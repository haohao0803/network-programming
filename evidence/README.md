# Transfer evidence

The C endpoints and tests in the submission correspond to b3675ef. The English player changes only the interface. No student IDs or submission documents are needed to run it.

* [Fixed mode](wsl/fixed.csv) covers 31 cases. Both sides confirmed 29 transfers. Dropping every FIN_ACK left a matching file without sender confirmation. A permanently closed window caused a bounded timeout.
* [Trace checks](wsl/traced.json) cover two more transfers. [Adaptive results](wsl/adaptive.csv) cover ten. See [build settings](wsl/build.json) for the 17 December run.
* [Linux netem results](netem/runs.csv) contain 16 earlier 64 KiB runs with matching hashes, one per setting. The final video compares fixed windows 1 and 16 in the delay profile. These runs are separate from the PC-to-server recording.

Run the checks on Linux with `make check-all TEST_TMPDIR=/dev/shm` and `make check-adaptive TEST_TMPDIR=/dev/shm`. The original trace and macOS summaries remain under docs/progress.
