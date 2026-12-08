//! L'etat du PC, resume pour la ville.

use crate::sys;
use serde::{Deserialize, Serialize};
use std::{
    collections::{HashMap, HashSet},
    net::IpAddr,
    time::Instant,
};
use sysinfo::{Networks, Pid, ProcessRefreshKind, ProcessesToUpdate, System, UpdateKind};

/// Base DB-IP Lite (CC BY 4.0, https://db-ip.com)
static GEO: &[u8] = include_bytes!("../data/dbip-country.mmdb");
const MAX_APPS: usize = 14;

#[derive(Serialize, Clone)]
pub struct App {
    id: String,
    name: String,
    path: String,
    /// Octets
    mem: u64,
    /// Pourcentage de tout le processeur
    cpu: f32,
    /// A une fenetre qu'on peut fermer
    window: bool,
    /// Lancee depuis Temp ou Telechargements
    odd: bool,
    countries: Vec<String>,
}

#[derive(Serialize, Clone)]
pub struct City {
    cpu: f32,
    mem: u64,
    mem_total: u64,
    /// Octets par seconde, dans les deux sens
    net: f64,
    /// Pays de la personne
    home: Option<String>,
    apps: Vec<App>,
}

#[derive(Deserialize)]
struct Country<'a> {
    country_code: Option<&'a str>,
}

pub struct Pc {
    info: System,
    nets: Networks,
    geo: Option<maxminddb::Reader<&'static [u8]>>,
    names: HashMap<String, String>,
    places: HashMap<IpAddr, Option<String>>,
    last: Instant,
}

#[derive(Default)]
struct Group {
    path: String,
    mem: u64,
    cpu: f32,
    pids: Vec<u32>,
}

impl Pc {
    pub fn new() -> Self {
        let mut pc = Pc {
            info: System::new().expect("lecture du PC impossible"),
            nets: Networks::new_with_refreshed_list().expect("lecture du reseau impossible"),
            geo: maxminddb::Reader::from_source(GEO).ok(),
            names: HashMap::new(),
            places: HashMap::new(),
            last: Instant::now(),
        };
        pc.refresh();
        pc
    }

    fn refresh(&mut self) {
        self.info.refresh_cpu_usage();
        self.info.refresh_memory();
        self.info.refresh_processes_specifics(
            ProcessesToUpdate::All,
            true,
            ProcessRefreshKind::nothing().with_cpu().with_memory().with_exe(UpdateKind::OnlyIfNotSet),
        );
        self.nets.refresh(true);
    }

    fn country(&mut self, ip: IpAddr) -> Option<String> {
        let geo = self.geo.as_ref()?;
        if self.places.len() > 4000 {
            self.places.clear();
        }
        self.places.entry(ip)
            .or_insert_with(|| geo.lookup::<Country>(ip).ok()?.country_code.map(str::to_string))
            .clone()
    }

    /// Le moteur de page web travaille pour une autre appli : on remonte jusqu'a elle.
    fn owner(&self, mut pid: Pid) -> Pid {
        for _ in 0..6 {
            let Some(p) = self.info.process(pid) else { break };
            if !sys::is_helper(&p.name().to_string_lossy()) {
                break;
            }
            match p.parent().filter(|q| self.info.process(*q).is_some()) {
                Some(q) => pid = q,
                None => break,
            }
        }
        pid
    }

    pub fn read(&mut self) -> (City, Vec<(String, Vec<u32>)>) {
        let secs = self.last.elapsed().as_secs_f64().max(0.2);
        self.last = Instant::now();
        self.refresh();
        let cores = self.info.cpus().len().max(1) as f32;

        let mut groups: HashMap<String, Group> = HashMap::new();
        for (pid, p) in self.info.processes() {
            let Some(owner) = self.info.process(self.owner(*pid)) else { continue };
            let Some(path) = owner.exe().map(|e| e.to_string_lossy().into_owned()) else { continue };
            if !sys::is_app(&path) {
                continue;
            }
            let g = groups.entry(sys::key(&path)).or_default();
            g.path = path;
            g.mem += p.memory();
            g.cpu += p.cpu_usage() / cores;
            g.pids.push(pid.as_u32());
        }

        let windows: HashSet<u32> = sys::pids_with_window().into_iter().collect();
        let mut list: Vec<(String, Group, bool, bool)> = groups.into_iter()
            .map(|(id, g)| {
                let w = g.pids.iter().any(|p| windows.contains(p));
                let odd = sys::is_odd(&id);
                (id, g, w, odd)
            })
            .filter(|(_, g, w, odd)| *w || *odd || g.mem > 60 << 20)
            .collect();
        list.sort_by_key(|(_, g, w, odd)| std::cmp::Reverse((*odd, *w, g.mem)));
        list.truncate(MAX_APPS);

        let mut remote: HashMap<u32, Vec<IpAddr>> = HashMap::new();
        for (pid, ip) in sys::connections() {
            remote.entry(pid).or_default().push(ip);
        }

        let mut pids = Vec::new();
        let mut apps = Vec::new();
        for (id, g, window, odd) in list {
            let mut countries: Vec<String> = Vec::new();
            for ip in g.pids.iter().filter_map(|p| remote.get(p)).flatten().copied().collect::<Vec<_>>() {
                if let Some(c) = self.country(ip) {
                    if !countries.contains(&c) {
                        countries.push(c);
                    }
                }
            }
            countries.sort();
            let name = self.names.entry(id.clone()).or_insert_with(|| {
                sys::description(&g.path).unwrap_or_else(|| sys::file_name(&g.path))
            }).clone();
            pids.push((id.clone(), g.pids));
            apps.push(App { id, name, path: g.path, mem: g.mem, cpu: g.cpu, window, odd, countries });
        }

        let bytes: u64 = self.nets.iter().map(|(_, n)| n.received() + n.transmitted()).sum();
        let city = City {
            cpu: self.info.global_cpu_usage(),
            mem: self.info.used_memory(),
            mem_total: self.info.total_memory(),
            net: bytes as f64 / secs,
            home: sys::home_country(),
            apps,
        };
        (city, pids)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pays() {
        assert_eq!(Pc::new().country("8.8.8.8".parse().unwrap()).as_deref(), Some("US"));
    }

    #[test]
    fn lit_le_vrai_pc() {
        let mut pc = Pc::new();
        std::thread::sleep(std::time::Duration::from_secs(2));
        let (city, _) = pc.read();
        println!("pays : {:?}, cpu {:.1}", city.home, city.cpu);
        for a in &city.apps {
            println!("{} {} Mo {:.1}% fenetre={} bizarre={} icone={} {:?}", a.name, a.mem >> 20, a.cpu, a.window, a.odd, sys::icon(&a.path).is_some(), a.countries);
        }
        assert!(city.mem_total > 0 && !city.apps.is_empty());
    }
}
