## Concept explanation
**Cloud computing** provides computing resources over the Internet, on demand, paid as you use them.

```
  You manage more <----------------> Provider manages more
  On-premises   IaaS      PaaS      SaaS
```

## Important definitions
- **Virtualisation**: running several virtual machines on one physical machine.
- **Hypervisor**: software that creates and runs virtual machines.
- **Data centre**: building housing servers.
- **Scalability**: growing or shrinking capacity.

## Important facts for the exam
| Service model | You get | Example |
| --- | --- | --- |
| IaaS | Virtual machines, storage, network | Amazon EC2 |
| PaaS | Platform to build and run apps | Google App Engine |
| SaaS | Ready software | Gmail, Office 365 |

- NIST characteristics: on-demand self-service, broad network access, resource pooling, rapid elasticity, measured service.
- **OpenStack** is open-source software for building clouds.

## Comparisons and differences
| Deployment | Used by |
| --- | --- |
| Public | Anyone, shared provider |
| Private | One organisation |
| Community | Organisations with a shared concern |
| Hybrid | A mix of the above |

## Practical example
A school stores files in **Google Drive** (SaaS). Teachers open them from home; nobody maintains a server.

## Important exam points
- Pay-as-you-go turns capital cost into running cost.
- Cloud needs a network connection.
- Security is a **shared responsibility** of provider and user.

## Commonly confused
- **Cloud storage vs backup**: syncing is not always a backup.
- **PaaS vs IaaS**: you deploy code versus you manage the OS.

## Quick revision
1. IaaS, PaaS, SaaS.
2. Public, private, community, hybrid.
3. Elasticity scales on demand.
4. Hypervisor runs VMs.
5. OpenStack is open source.

## Practice questions
**Q1 (Easy).** Gmail is an example of:
- A) PaaS  B) LAN  C) IaaS  D) SaaS
- **Answer: D.**

**Q2 (Easy).** Which model offers virtual machines and storage?
- A) DaaS only  B) SaaS  C) PaaS  D) IaaS
- **Answer: D.**

**Q3 (Medium).** Which technology lets one physical server act as several computers?
- A) Virtualisation  B) Data compression  C) Defragmentation  D) Partition formatting
- **Answer: A.**

**Q4 (Medium).** A college keeps sensitive records on its own cloud and uses a public cloud for its website. This is:
- A) private only  B) community  C) hybrid  D) public only
- **Answer: C.**

**Q5 (Medium).** Adding servers automatically when traffic rises shows:
- A) defragmentation  B) phishing  C) rapid elasticity  D) encryption
- **Answer: C.**

**Q6 (Hard).** Developers upload code and the provider manages OS and runtime. This is:
- A) SaaS  B) PaaS  C) IaaS  D) on-premises
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, page 33 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- NIST definition of cloud computing (SP 800-145): https://csrc.nist.gov/pubs/sp/800/145/final
