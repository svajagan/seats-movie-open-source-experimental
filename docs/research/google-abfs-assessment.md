# Google ABFS applicability assessment

**Recommendation: defer; do not adopt for this repository today.**
**Status:** Documentation research only. No ABFS installation, kernel module, remote cache, or benchmark was run.

## What ABFS is designed to solve

ABFS is a content-addressable filesystem and build-cache stack. Its core includes a Linux CASFS kernel module, client daemons/cache, remote CAS services, and a content-addressable build executor (Ninja-go) with read-patch verification. Its strongest documented use case is very large Git workspaces and Ninja-based Android builds.

Google's published benchmark reports Android source checkouts and builds on a large GCE VM with the remote cache in the same VPC. Those measurements are not transferable to this repository and are not treated as expected speedups here.

## Fit against this repository

The current repository is a small Rust workspace plus static HTML/CSS/JavaScript. It does not use Android Soong/Ninja, does not contain a massive multi-repository checkout, and does not currently demonstrate a shared build-cache bottleneck. The normal workflow is GitHub checkout plus Cargo and Node tests. Cargo already provides incremental compilation locally; CI runs standard GitHub Actions.

ABFS would introduce a Go toolchain, privileged installation steps, Linux kernel compatibility constraints for CASFS, daemon management, remote storage/cache services, network dependency, monitoring and additional security ownership. The upstream system-admin documentation also warns that its CAS server lacks authentication and authorization; any experiment with a remote server would need strict network isolation and must never contain secrets or private customer data.

## Evidence and references

- [ABFS overview and installation prerequisites](https://google.github.io/abfs/): Go toolchain, build/install steps, and CASFS kernel-module setup.
- [ABFS architecture](https://google.github.io/abfs/doc/ARCHITECTURE.html): CASFS, cacheman, mount daemon, tapping and two-phase cache verification.
- [ABFS system administration](https://google.github.io/abfs/doc/sysadmin/): remote CAS server, git-pushers and infrastructure requirements; notes missing authentication/authorization.
- [Google's published ABFS benchmark](https://github.com/google/abfs): Android-oriented measurements on a large VM with a colocated remote cache.

## Decision

**Defer.** The expected value is currently lower than the operational and security cost. Do not add ABFS to CI, local setup, runtime dependencies or repository workflows.

Reconsider only if measured pain changes materially, for example:
- checkout or dependency acquisition dominates agent iteration time;
- many concurrent workspaces repeatedly compile the same large dependency graph;
- a hermetic, cacheable build graph exists and cache misses are measurable;
- an isolated Linux VM, secure remote cache, and an owner for the service are available.

## Required experiment if reconsidered

Run a separately approved, isolated Linux VM experiment. Record kernel/OS, CPU/RAM/disk, network topology, Go and Rust versions, repository commit, cold/warm cache state, exact commands, at least five repetitions, median and spread for checkout/build, disk and network usage, cache hit rate, failure rate, and teardown. Compare ordinary Git + Cargo builds with ABFS only if the supported build path is clear. Do not benchmark on the production GitHub Pages runner.

This report does not claim the requested benchmark was performed. Issue acceptance criteria requiring an isolated VM and reproducible measurements remain open.
