# CokacRemote

A peer-to-peer remote desktop host for **macOS**, with an unreleased **Windows** port. You open the host's address in a browser on another device of your Tailscale network, enter the host's password, and control the desktop.

CokacRemote is a modified version of **[TailRemote](https://github.com/LewisOrton/tailremote)** by Lewis Orton, modified starting 19 December 2026 and distributed under the same license (AGPL-3.0); see [NOTICE.md](NOTICE.md). It is not the official TailRemote and is not endorsed by its author. The media engine (TailRTC), HTTP server (TailHTTP) and the native macOS host are upstream work; see the [changelog](CHANGELOG.md) for the upstream history this fork is based on (v2.3.1).

## What this fork changes

- **A remote password is required.** Every remote connection must enter a password set on the host before it can see the screen, send input, use the clipboard or transfer files. Until one is set, remote access is refused. Details and limits are in [SECURITY.md](SECURITY.md).
- **An access log.** Sign-ins that worked or failed, and remote sessions starting and ending, are recorded on the host in `~/Library/Logs/CokacRemote/access.log`. It never contains passwords or anything shown or typed.
- **Remote access at the login window (optional, experimental).** After a restart, before anyone has logged in, you can connect with the same address and remote password, see the login window and log in. Off by default; see [Reaching the Mac after a restart](#reaching-the-mac-after-a-restart).
- **Tailscale only.** Direct Network (LAN / other VPN) mode is disabled, because it would carry the password over plain HTTP.
- **No auto-update.** The host never contacts an update server. New versions are published as [releases](https://github.com/kstost/cokactail/releases) of this repository.
- **Locale packs are served by the host** instead of a CDN.
- **macOS first.** The Windows host builds from source and is tested on a build server, but there is no released build; see [Platform support](#platform-support). Upstream's Linux host is not part of this fork.
- **Renamed** (app, command `cokacremote`, bundle identifier `com.cokacdir.cokacremote`) so it does not collide with, or pass for, the original.

Upstream's native iOS, Android and Steam apps are not expected to work with this fork, since they do not know the password step. Use a browser.

There is also **[CokacRemote Viewer](https://github.com/kstost/cokactail-viewer)**, a small separate app that opens the host's web viewer in its own window and sends every key, including system shortcuts, to the remote desktop.

## Download

A signed and notarized macOS build (Apple Silicon, macOS 13 or later) is attached to each [release](https://github.com/kstost/cokactail/releases). Open the DMG, drag CokacRemote to Applications, and continue with [Use](#use). Each release names the git tag it was built from; that tag is its source code. There is no released Windows build.

## Build

```sh
# macOS (Swift 5.10+ / Xcode Command Line Tools)
./macos/install.sh
open ~/Applications/CokacRemote.app
```

```powershell
# Windows (CMake 3.24+ and Visual Studio 2022 C++ Build Tools), see windows/README.md
.\windows\build.ps1 -Architecture x64
```

See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for signing and tests.

## Use

1. Install [Tailscale](https://tailscale.com) on the host and on the device you will connect from, signed in to the same tailnet.
2. Start CokacRemote on the host and set the remote password: use the control in the footer of the hub window, or run `cokacremote password`.
3. Open the address shown in the hub window (`https://<host>.<tailnet>.ts.net:7443`) in a browser on the other device and enter the password.

```sh
cokacremote start      # Start the host and print its address
cokacremote password   # Set or change the remote password
cokacremote log        # Show recent sign-ins and remote sessions
cokacremote login-window on   # Allow remote access at the login window (macOS)
cokacremote status     # Address, displays, permissions, sessions and peers
cokacremote stop       # Stop the host
```

### Reaching the Mac after a restart

Normally the host starts when you log in, so a Mac that has just restarted cannot be reached until someone logs in at its keyboard. To reach it at the login window:

1. Turn **FileVault off**. With FileVault on, nothing runs after a restart until the disk is unlocked at the Mac itself.
2. Run Tailscale as a system daemon, so it is connected before login. The Tailscale app from the App Store or the standalone app only connects after login. Quit and remove that app, then: `brew install tailscale`, `sudo tailscaled install-system-daemon`, `tailscale up`.
3. In CokacRemote turn on **Launch at login** and **Remote unlock**, set the remote password, and check that the Mac is reachable as usual.
4. Turn on **Allow Remote Access at the Login Window** in the menu bar icon's menu, or run `cokacremote login-window on`. macOS asks for an administrator's password. `cokacremote login-window` shows whether it is ready, and `cokacremote log` includes sign-ins made at the login window.

After the next restart or logout, open the usual address and enter the remote password. You see the login window; type your account password to log in. The connection then drops for a moment while the ordinary host starts, and you enter the remote password once more.

Before login only the screen, keyboard and mouse are available: no sound, clipboard, files or display changes. This has been written and unit-tested but not yet confirmed on a real Mac across restarts, so test it while you still have physical access. What it runs and what it risks is described in [SECURITY.md](SECURITY.md).

## Platform support

That is about the host, the computer you connect to:

| | macOS (Apple Silicon, 13.0 or later) | Windows 10 version 1903 or later, Windows 11 (x64) |
|---|---|---|
| Released build | Signed and notarized | None; build from source, unsigned |
| Tested | Unit tests, and in use | Unit and HTTP tests on GitHub Actions; no remote session on a real PC over Tailscale yet |
| Remote password, Tailscale only, access log | Yes | Yes |
| Remote access at the login window, Remote Unlock | Yes (experimental) | No |

The device you connect from can be anything with a browser and Tailscale, including Windows, Linux, iOS and Android.

The Windows host was removed in 1.3.0 because nobody had verified it here, and is back with the changes made to the macOS host since. TailRemote, the project this is forked from, also has a Linux host; its source is in upstream TailRemote, and in this repository's history up to the tag `cokacremote-v1.1.0`.

## Disclaimer

CokacRemote is provided free of charge, "AS IS", without warranty of any kind, either express or implied. The software may contain bugs, errors, security vulnerabilities, or other defects and is not guaranteed to operate correctly, reliably, or securely under all circumstances.

**Use this software entirely at your own risk.**

To the maximum extent permitted by applicable law, the developers and contributors shall not be held liable for any damages or losses arising from the use of or inability to use this software, including but not limited to data loss, data corruption, privacy breaches, unauthorized access, unintended remote actions, system failures, financial losses, business interruptions, or any other direct, indirect, incidental, or consequential damages.

Users are responsible for maintaining appropriate backups, implementing adequate security measures, and ensuring that the software is suitable for their intended use.

## License

[AGPL-3.0](LICENSE). Third-party notices are in [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md). If you run a modified version that others connect to, section 13 of the license requires you to offer them its source; the connection screen links to this repository for that purpose, so change that link if you fork this in turn.
