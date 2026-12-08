# Lance l'AppImage sur un bureau virtuel et prend des photos : seule, sous une fenetre, puis de retour.
mkdir -p essai
cat > /tmp/essai.sh <<'S'
openbox & sleep 2
chmod +x out/Megapole-linux.AppImage
APPIMAGE_EXTRACT_AND_RUN=1 out/Megapole-linux.AppImage > essai/sortie.txt 2>&1 &
sleep 60
import -window root essai/1-bureau.png
xprop -root _NET_ACTIVE_WINDOW _NET_CLIENT_LIST_STACKING > essai/fenetres.txt
W=$(xdotool search --name '^Megapole$' | tail -1); xprop -id "$W" _NET_WM_WINDOW_TYPE _NET_WM_STATE _NET_WM_PID >> essai/fenetres.txt
cpu() { ps -eo pid,pcpu,rss,args --sort=-pcpu | grep -iE 'megapole|WebKit' | grep -v grep | cut -c1-110; top -b -d 5 -n 2 | grep -iE 'megapole|WebKit' | tail -4; }
echo "-- bureau" >> essai/fenetres.txt; cpu >> essai/fenetres.txt
mousepad & sleep 12
import -window root essai/2-fenetre.png
echo "-- fenetre ouverte (doit etre en pause)" >> essai/fenetres.txt; cpu >> essai/fenetres.txt
xdotool mousemove 1500 900 click 3; sleep 10
import -window root essai/3-menu.png
wmctrl -lp >> essai/fenetres.txt
S
export XDG_SESSION_TYPE=x11 LANG=fr_FR.UTF-8
xvfb-run -a -s "-screen 0 1600x900x24" dbus-run-session bash /tmp/essai.sh
cat essai/fenetres.txt essai/sortie.txt
pgrep -f -i megapole > /dev/null || true
