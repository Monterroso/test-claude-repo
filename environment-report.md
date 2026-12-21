# Execution environment report

Collected on 2026-12-21 from a Claude Code cloud session. The container is ephemeral, so versions and limits may differ in a later session.

## Summary

- Ubuntu 24.04 on x86_64, with 4 CPUs, 15 GiB of memory and no swap, running as root.
- Node.js 22 is the default runtime. Python, Ruby, Go, Rust, Java, PHP and C/C++ toolchains are also installed.
- The sample Node.js HTTP app in [`http-app/`](http-app/) runs, and its 5 tests pass.
- **`example.com` is not reachable.** The session's network policy refuses it with HTTP 403.

## System

### `uname -a`

```
Linux vm 6.18.44-fc-v3140 #1 SMP PREEMPT_DYNAMIC @0 x86_64 x86_64 x86_64 GNU/Linux
```

### `nproc`

```
4
```

### `free -h`

```
               total        used        free      shared  buff/cache   available
Mem:            15Gi       346Mi        15Gi        16Mi       274Mi        15Gi
Swap:             0B          0B          0B
```

### `df -h`

The project file share is left out because its name contains an internal identifier.

```
Filesystem               Size  Used Avail Use% Mounted on
tmpfs                     16G   20K   16G   1% /dev/shm
/dev/vda                 252G  8.8G   61G  13% /
/dev/vdc                 342M  311M   24M  93% /opt/claude-code
/dev/vdd                  53M   36M   16M  70% /opt/env-runner
model_tools_unavailable  4.0K     0  4.0K   0% /mnt/sandboxing/model_tools_env/v1/python
tmpfs                    7.9G     0  7.9G   0% /sys/fs/cgroup
tmpfs                    1.0M     0  1.0M   0% /run/sandbox-telemetry
```

### Other details

- OS: Ubuntu 24.04.5 LTS
- User: `root` (uid 0)
- Open file limit: 20,000. Process limit: 64,258.
- `systemd-detect-virt` reports `docker`. The `-fc-` in the kernel name suggests a Firecracker microVM, but this was not confirmed.

## Development runtimes and tools

| Runtime | Version | Notes |
| --- | --- | --- |
| Node.js | 22.23.5 | Default. 24.22.3 is in `/opt/node24`. |
| Bun | 1.4.4 | |
| Python | 3.13.18 | Default. 3.11 and 3.12 are also in `/usr/bin`. |
| Ruby | 3.3.6 | Default. 3.1.6 and 3.2.6 are also in `/opt`. |
| Go | 1.24.7 | |
| Rust | 1.97.0 | With Cargo 1.97.0 |
| Java (OpenJDK) | 21.0.13.1 | |
| PHP | 8.3.6 | |
| Perl | 5.38.2 | |
| GCC / G++ | 13.3.0 | |
| Clang | 18.1.3 | |

| Tool | Version |
| --- | --- |
| npm | 10.9.9 |
| Yarn | 1.22.22 |
| pnpm | 10.28.0 |
| pip | 24.0 |
| uv | 0.11.32 |
| Maven | 3.9.11 |
| Gradle | 8.14.3 |
| Make | 4.3 |
| CMake | 3.28.3 |
| Git | 2.43.0 |
| GitHub CLI | 2.89.0 |
| Docker client | 29.9.3 |
| PostgreSQL client | 16.15 |
| Redis server | 7.0.15 |

Not found on `PATH`: Deno, .NET, the `sqlite3` command, Elixir, Swift, R and Kotlin.

## Node.js HTTP application

The app uses only Node's standard library and listens on `127.0.0.1`, on port 3000 unless `PORT` is set.

| Request | Response |
| --- | --- |
| `GET /health` | `200 {"status":"ok"}` |
| `GET /hello?name=Ada` | `200 {"message":"Hello, Ada!"}` |
| Unknown path | `404 {"error":"Not found"}` |
| Known path, other method | `405 {"error":"Method not allowed"}` |

To run it:

```sh
cd http-app
npm test
npm start
```

Results: `npm test` passed 5 of 5 tests. The server was also started on port 3456 and answered `curl` requests to `/health`, `/hello` and an unknown path with 200, 200 and 404.

## Network access

| Check | Result |
| --- | --- |
| `curl https://example.com` | Failed: `CONNECT tunnel failed, response 403` |
| `curl http://example.com` | Failed: `Could not resolve host` |
| DNS lookup of `example.com` | Failed: no result |
| Node `fetch` of `https://example.com` through the proxy | Failed: `fetch failed` |
| `https://registry.npmjs.org/express` | 200 |
| `https://github.com` home page | 400, although `git ls-remote` against this repository works |

The proxy log gives the reason for the HTTPS failures: this session's network settings do not allow `example.com`. The refusal comes from the environment, not from the site.

## Restrictions

Observed in this session:

- **Host allowlist.** Outbound HTTPS goes through a local proxy that refuses hosts outside the environment's network policy with HTTP 403.
- **No direct route for plain HTTP.** Only `HTTPS_PROXY` is set, and `example.com` does not resolve locally, so the `http://` request failed at DNS.
- **No Docker daemon.** The client is installed, but `/var/run/docker.sock` does not exist. Starting a daemon was not attempted.
- **Disk allowance.** `/` shows 252 GB in total but 61 GB available with 8.8 GB used, so the total overstates the usable space.
- **No swap.**

Stated in the environment's own documentation, not tested here:

- The proxy re-terminates TLS, so tools must trust its CA bundle. The standard CA variables are already set.
- Node's built-in `fetch` ignores `HTTPS_PROXY` unless `NODE_USE_ENV_PROXY=1` is set.
- gRPC, WebSocket upgrades, client mTLS, certificate-pinned clients, HTTPS on ports other than 443, and raw TCP database connections do not work through the proxy.
- The container is temporary, so work must be pushed to be kept.
