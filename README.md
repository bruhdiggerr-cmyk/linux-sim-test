# MovlyGames Terminal

A fullscreen Windows Terminal–style web app featuring **MovlyGames** branding (`(c) MovlyGames Corporation. All rights reserved.`) and interactive simulation of Arch Linux / Unix commands.

## How to Run
1. Extract this ZIP archive.
2. Open `index.html` in any modern web browser (Chrome, Edge, Firefox, Safari).
3. Press **F11** (or click the maximize button in the top-right corner) for true OS fullscreen.

## Shortcuts
- **Tab**: Autocomplete command or file/directory name
- **Up / Down Arrows**: Cycle command history
- **Ctrl + L**: Clear screen
- **q / Esc**: Exit interactive viewers (`top`, `htop`, `btop`, `less`)
- **+ button**: Open a new terminal tab

## Included Commands
- **Pacman & AUR**: `pacman -Syu`, `pacman -S`, `pacman -Rns`, `pacman -Ss`, `pacman -Qi`, `pacman -Sc`, `pacman -Qdt`, `pacman -Qe`, `yay -Syu`, `paru -S`
- **Services**: `systemctl status|start|stop|enable|disable`, `journalctl -xeu`
- **Files & Directories**: `ls`, `cd`, `pwd`, `cp`, `mv`, `rm`, `mkdir`, `ln`, `find`, `fd`, `tree`, `touch`
- **Text & Inspection**: `cat`, `less`, `head`, `tail`, `grep`, `awk`, `sed`, `diff`, `wc`
- **Permissions & Users**: `chmod`, `chown`, `sudo`, `su`, `useradd`, `usermod`, `passwd`, `id`, `whoami`
- **Disks & Mounts**: `lsblk`, `blkid`, `df -h`, `du -sh`, `mount`, `umount`, `findmnt`
- **Networking**: `ip a`, `ip r`, `ss -tulpn`, `ping`, `curl`, `dig`, `nmcli`, `iwctl`
- **Processes & Hardware**: `ps aux`, `top`, `htop`, `btop`, `kill`, `uname -a`, `lscpu`, `lspci`, `lsusb`, `free -h`
- **Archives & Transfers**: `tar`, `gzip`, `xz`, `zstd`, `unzip`, `rsync`, `scp`
