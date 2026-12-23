// VInotes chapter: Cloud Computing, the Application Development Life Cycle and OpenStack (theory + practicals 148–154).
// Notes come from the user's own ChatGPT notes (shared 2026-12-24), checked and corrected before adding.
// This file imports nothing, so the node tests can load it directly.
import type { VIQuestion } from './connected-world';

export const CLOUD_COMPUTING = {
  slug: 'cloud-computing',
  title: 'Cloud Computing',
  addedOn: '2026-12-24',
  topics: ['cloud-sdlc/cloud', 'cloud-sdlc/sdlc'],
  syllabus: [
    'Introduction to cloud computing',
    'Benefits of cloud services and different categories',
    'Resources available in the cloud',
    'Phases of the Application Development Life Cycle',
    'Roles in each phase of the Application Development Life Cycle',
    'OpenStack',
    'Practical 148: practice with IaaS using free cloud services',
    'Practical 149: practice with PaaS using free cloud services',
    'Practical 150: practice with SaaS using free cloud services',
    'Practical 151: host a website in a free cloud',
    'Practical 152: identify the phases of the Application Development Life Cycle',
    'Practical 153: describe the roles in each phase',
    'Practical 154: create a VM using OpenStack',
  ],
  notes: `> **Exam focus:** Most asked: **IaaS / PaaS / SaaS with examples**, **public / private / hybrid / community cloud**, the **5 NIST characteristics**, **OpenStack components (Nova, Neutron, Cinder, Swift, Glance, Keystone, Horizon, Heat)**, the **order of ADLC phases**, **who does what** in each phase, **testing types** and **maintenance types**.

## 1. What is cloud computing?
**Cloud computing** is the delivery of computing services (servers, storage, databases, networking, software and applications) **over the Internet, on demand**, usually paid for as you use them.

In simple words: instead of buying and looking after your own servers, you **rent** computing resources from a **cloud service provider**.

**Everyday examples:** photos in Google Drive, email in Gmail, Microsoft 365 in a browser, a virtual server rented from AWS, a website hosted on a cloud platform.

| Traditional computing | Cloud computing |
| --- | --- |
| Own physical servers | Rent resources from a provider |
| High initial investment (CapEx) | Low initial cost; pay as you go (OpEx) |
| Organisation maintains the hardware | Provider manages the underlying infrastructure |
| Limited, slow scalability | Scale up or down quickly |
| Software installed locally | Software used over the Internet |
| Capacity must be planned in advance | Resources provisioned on demand |

> **Trap:** "Cloud" does not mean data is stored without hardware. Cloud services run in **physical data centres** full of servers, storage and network equipment.

## 2. Five essential characteristics (NIST)
NIST (the US National Institute of Standards and Technology) lists **five essential characteristics**:

| Characteristic | Meaning | Example |
| --- | --- | --- |
| **On-demand self-service** | Users get resources themselves, without calling the provider | Creating a VM from a cloud dashboard |
| **Broad network access** | Available over the network from many kinds of devices | Google Drive on laptop, phone and tablet |
| **Resource pooling** | Provider's resources serve many customers (**multi-tenant**) | Many companies on the same data centre |
| **Rapid elasticity** | Resources grow or shrink quickly with demand | More servers during an online sale |
| **Measured service** | Use is metered, monitored and billed | Paying per GB stored or per hour a server runs |

> **Remember:** **O-B-R-R-M**: On-demand, Broad network, Resource pooling, Rapid elasticity, Measured service.

NIST also defines the **3 service models** (IaaS, PaaS, SaaS) and **4 deployment models** (public, private, hybrid, community).

## 3. Benefits and drawbacks
| Benefit | What it means |
| --- | --- |
| Cost efficiency | No big hardware purchase or upkeep |
| Scalability | Add or remove capacity as needed |
| Accessibility | Use from anywhere with Internet |
| Flexibility | Pick exactly the resources the business needs |
| Reliability / high availability | Providers use redundant infrastructure |
| Disaster recovery and backup | Data and services can be restored after a failure |
| Automatic updates | Provider patches and updates the platform |
| Collaboration | Many users work on the same files |
| Global reach | Deploy in regions around the world |
| Faster deployment | Resources ready in minutes |

**Drawbacks:**
- Needs an Internet connection.
- Security and privacy risks.
- **Vendor lock-in**: moving to another provider becomes hard or costly because of its technology, services or data formats.
- Service outages and downtime.
- Less control over the underlying infrastructure.
- Compliance and legal issues (where data is stored).
- Data transfer (egress) costs and surprise bills.
- Dependence on the provider; migration can be complex.

## 4. Two ways to classify clouds
> **Trap:** Do not mix the two lists.

- **By service (what you get):** IaaS, PaaS, SaaS (and FaaS).
- **By deployment (who uses the infrastructure):** public, private, hybrid, community.

## 5. Deployment models
| Model | Who uses it | Key points | Example |
| --- | --- | --- | --- |
| **Public cloud** | General public | Owned and run by a provider; shared resources; low starting cost | AWS, Microsoft Azure, Google Cloud |
| **Private cloud** | **One organisation only** | Dedicated resources, more control, own security policies; run in-house or by a third party; costlier | A bank's own OpenStack cloud |
| **Hybrid cloud** | Mix | **Two or more distinct clouds (e.g. private + public)** joined so data and apps can move | Bank keeps customer records private, runs its website on public cloud |
| **Community cloud** | Organisations with **common needs** (security, policy, compliance) | Shared by a selected group | Several government departments |

- **Multi-cloud** = using services from **more than one provider** (e.g. AWS and Azure). It is not the same as hybrid.

## 6. Service models: IaaS, PaaS, SaaS
**IaaS – Infrastructure as a Service:** virtual machines, storage and networks over the Internet. The provider runs the hardware and virtualisation; **you manage the OS, runtime, apps and data**.
- Examples: **Amazon EC2**, Azure Virtual Machines, Google Compute Engine, **OpenStack**-based private clouds, DigitalOcean Droplets.
- You get: VMs, vCPUs, RAM, virtual disks, storage, virtual networks, IP addresses, firewalls/security groups, load balancers, VM images.
- Example: renting a VM with 2 vCPU, 4 GB RAM, 50 GB disk, installing Ubuntu and Apache yourself.

**PaaS – Platform as a Service:** a ready platform to **develop, test, deploy and run** apps without managing servers or the OS.
- Examples: **Google App Engine**, Azure App Service, **Heroku**, Render, AWS Elastic Beanstalk.
- You get: OS and runtime, language support, middleware, development tools, database integration, deployment tools, frameworks.
- Example: a developer pushes a Python app; the platform runs the server and runtime.

**SaaS – Software as a Service:** **ready-to-use software** over the Internet, usually in a browser.
- Examples: **Gmail, Google Docs/Sheets, Microsoft 365, Salesforce, Dropbox, Zoom, Canva**.
- Features: nothing to install, subscription pricing, automatic updates, central maintenance, multi-user access.

| Layer | On-premises | IaaS | PaaS | SaaS |
| --- | --- | --- | --- | --- |
| Applications | You | You | You | Provider |
| Data | You | You | You | Provider (you own the data) |
| Runtime / middleware | You | You | Provider | Provider |
| Operating system | You | **You** | Provider | Provider |
| Virtualisation | You | Provider | Provider | Provider |
| Servers, storage, network | You | Provider | Provider | Provider |
| Data centre | You | Provider | Provider | Provider |

| | IaaS | PaaS | SaaS |
| --- | --- | --- | --- |
| Provides | Infrastructure | Development platform | Finished software |
| Main user | IT / system administrator | **Developer** | **End user** |
| Who manages the OS | Customer | Provider | Provider |
| Control for the customer | **Highest** | Medium | **Lowest** |
| Example | Amazon EC2 | Google App Engine | Gmail |

> **Remember:** IaaS = rent an empty shop; PaaS = rent a fitted shop and bring your goods; SaaS = buy the ready service.

**Other "as a Service" terms:** **FaaS** (Function as a Service, serverless, e.g. AWS Lambda), DBaaS (Database), STaaS (Storage), XaaS/everything as a service.

## 7. Resources available in the cloud
| Type | Examples |
| --- | --- |
| **Compute** | Virtual machines, vCPUs, RAM, GPUs, containers, serverless functions |
| **Storage** | Object, block, file and archive storage |
| **Networking** | Virtual networks, subnets, routers, firewalls, IP addresses, DNS, VPN, load balancers, gateways, network interfaces |
| **Database** | Relational (MySQL, PostgreSQL), NoSQL (MongoDB), managed databases, backup, replication |
| **Security** | IAM, authentication, authorisation, encryption, security groups, firewalls, key management, MFA |
| **Other** | Analytics, AI/ML, monitoring, backup, disaster recovery, developer tools, **CDN** |

| Storage type | How it stores data | Used for |
| --- | --- | --- |
| **Object storage** | Files as objects with metadata, in buckets | Photos, videos, backups (AWS S3, OpenStack Swift) |
| **Block storage** | Fixed-size blocks, attached as a virtual disk | VM hard disks (AWS EBS, OpenStack Cinder) |
| **File storage** | Shared folders over a network file system | Team shares (AWS EFS, OpenStack Manila) |
| Archive storage | Cheap, slow long-term storage | Old records and backups |

## 8. Cloud terminology
| Term | Meaning |
| --- | --- |
| Data centre | Building that houses the servers, storage and network |
| Server | Computer that provides services to others |
| **Virtual machine (VM)** | Software computer with its own OS, running on real hardware |
| **Hypervisor (VMM)** | Software that creates and runs VMs (Virtual Machine Monitor) |
| Virtualisation | Making virtual versions of hardware, OS, storage or networks |
| Multi-tenancy | Many customers share the same infrastructure |
| **Scalability** | Ability to increase or decrease capacity |
| **Elasticity** | Capacity adjusts **automatically and quickly** to demand |
| Provisioning | Allocating resources |
| Deployment | Making an application available for use |
| API | Application Programming Interface |
| **SLA** | **Service Level Agreement**: the promised uptime and service terms |
| Uptime / downtime | Time a service is working / not working |
| CDN | Content Delivery Network: copies of content near users |
| IAM | Identity and Access Management |
| Pay-as-you-go | Paying only for what you use |
| Auto scaling | Automatically adding or removing servers |
| Load balancing | Spreading traffic over several servers |
| Serverless | Running code without managing servers |
| Containerisation | Packing an app with its dependencies (Docker) |
| Microservices | An app built from small independently deployable services |
| Edge computing | Processing data near where it is created |
| Fog computing | A layer between edge devices and the central cloud |
| Cloud migration | Moving apps or data into the cloud |

## 9. Virtualisation and hypervisors
**Virtualisation** creates virtual versions of computing resources.
- **Server** virtualisation: one physical server split into many VMs.
- **Storage** virtualisation: many disks pooled into one logical store.
- **Network** virtualisation: logical networks on top of physical ones.
- **Desktop** virtualisation: virtual desktops (VDI).
- **Application** virtualisation: apps run in an isolated layer.
- **OS-level** virtualisation: isolated environments sharing one kernel (containers).

A **hypervisor** lets many VMs run on one physical computer.

| Type 1 (bare-metal) | Type 2 (hosted) |
| --- | --- |
| Runs **directly on the hardware** | Runs **as an application on a host OS** |
| Faster, used in data centres | Used on desktops and laptops |
| **VMware ESXi, Microsoft Hyper-V, Xen, KVM** | **Oracle VirtualBox, VMware Workstation** |

- **KVM** (Kernel-based Virtual Machine) is built into the Linux kernel and is the **most common hypervisor under OpenStack**.

| Virtual machine | Container |
| --- | --- |
| Virtualises hardware | Isolation at the OS level |
| Has its own guest OS | Shares the host OS kernel |
| Heavier, slower to start | Lightweight, starts in seconds |
| e.g. VirtualBox VM | e.g. **Docker** container (managed at scale by **Kubernetes**) |

## 10. Cloud security
- **Authentication** = proving **who you are** (password, OTP). **Authorisation** = deciding **what you may do** (view but not delete).
- **Encryption at rest** protects stored data; **encryption in transit** protects data moving over the network (HTTPS/TLS).
- **Firewall / security group**: allows or blocks traffic by rules.
- **MFA**: two or more different factors (password + OTP).
- **Backup** = extra copies for recovery; **disaster recovery** = getting services running again after a major failure.

**Threats:** data breaches, data loss, weak passwords, **misconfigured storage** (e.g. public buckets), insecure APIs, malware, DoS/DDoS, account hijacking, insider threats, unauthorised access.

**Shared responsibility model:** the provider secures **the cloud itself** (data centres, hardware, virtualisation); the customer secures **what they put in the cloud** (data, accounts, configuration). The customer does the most in IaaS and the least in SaaS.

## 11. Major cloud providers
| Provider | Key services |
| --- | --- |
| **Amazon Web Services (AWS)** | **EC2** (VMs), **S3** (object storage), RDS (databases), **Lambda** (serverless) |
| **Microsoft Azure** | Azure VMs, Blob Storage, Azure SQL, App Service |
| **Google Cloud** | Compute Engine, Cloud Storage, **App Engine** |
| IBM Cloud | Virtual servers, storage, cloud services |
| Oracle Cloud | Compute, Object Storage, Autonomous Database |
| DigitalOcean | Droplets, App Platform |
| **OpenStack** | Open-source software to build your own cloud |

## 12. Application Development Life Cycle (ADLC)
**ADLC** is the step-by-step process to **plan, design, build, test, deploy and maintain** an application. You do not start with coding.

**Example:** building an online student attendance app for a school: understand the school's needs, plan, design screens and database, write the code, test, hand it to teachers, then keep fixing and improving it.

**Seven phases, in order:**
- 1. **Requirement analysis**
- 2. **Planning** (with feasibility study)
- 3. **Design**
- 4. **Development (coding)**
- 5. **Testing**
- 6. **Deployment**
- 7. **Maintenance**

Books sometimes merge planning with requirement analysis, but the activities stay the same.

> **Trap:** **Coding is the 4th phase, not the first.** Requirements and planning come before it.

## 13. Phase 1: Requirement analysis
Find out **what the customer and users need**. It is the first phase.
- Collect requirements; understand business goals and problems; identify target users; discuss with stakeholders; write the requirement document.
- **Functional requirements** = **what the app must do** (teacher marks attendance, student views attendance, admin makes reports, users log in).
- **Non-functional requirements** = **how well it must do it** (secure, fast, supports many users, reliable, easy to use).
- Document: **SRS – Software Requirements Specification**.
- People: client, **business analyst**, system analyst, project manager, end users.

## 14. Phase 2: Planning and feasibility
Decide **how** the app will be built, **cost, time and resources**.
- Activities: scope, cost estimate, time estimate, resource allocation, team formation, risk identification, scheduling, feasibility study.
- Document: **project plan**.
- People: **project manager**, business analyst, technical lead, finance team, client.

| Feasibility | Question it answers |
| --- | --- |
| **Technical** | Is the technology available? |
| **Economic** | Is it financially worth it? (cost–benefit) |
| **Operational** | Will it work in the organisation and will people use it? |
| Legal | Does it follow the law? |
| Schedule | Can it be finished in time? |

## 15. Phase 3: Design
Turn requirements into the **technical structure and look** of the app.
- Activities: architecture, database design, **UI** (User Interface) and **UX** (User Experience) design, network design, choosing languages and frameworks, security design, technical specifications, wireframes and prototypes.
- **HLD – High-Level Design**: the **overall system**: main modules, architecture, database architecture, technology choice, how parts talk to each other.
- **LLD – Low-Level Design**: the **inside of each module**: algorithms, functions, classes, data structures, table details.
- People: **software architect**, UI/UX designer, database designer, technical lead, system designer.

> **Remember:** HLD = the big picture; LLD = the fine detail.

## 16. Phase 4: Development (coding)
Turn the design into a **working program**.
- Activities: write source code, build modules, frontend and backend, connect the database, integrate APIs, add login, follow coding standards, **version control (Git)**, code review.
- **Frontend** (what the user sees): HTML, CSS, JavaScript.
- **Backend** (server-side logic): Python, Java, PHP, Node.js.
- **Database**: MySQL, PostgreSQL, MongoDB.
- Tools: VS Code, PyCharm, **Git and GitHub**, JDK, Python, Node.js.
- People: software developers/programmers (frontend, backend, database), DevOps engineers.

## 17. Phase 5: Testing
Find **bugs** and check the app meets the requirements: functionality, performance, security, compatibility; report defects and retest fixes.

| Testing type | What it checks | Example |
| --- | --- | --- |
| **Unit** | **One function or component on its own** | The login validation function |
| **Integration** | **Modules working together** | Login module talking to the database |
| **System** | The **whole app** as one | The full attendance system |
| **Acceptance (UAT)** | Does the **customer** accept it? | School staff approve it |
| **Regression** | New changes **did not break old features** | Retest after an update |
| Performance / load | Speed and stability under load | 1,000 users at once |
| Security | Weak points, login, data protection | Password attacks |
| Usability | Is it easy to use? | Teachers try the screens |

Order of levels: **unit, integration, system, acceptance**.

| Black box testing | White box testing |
| --- | --- |
| **Code is not looked at** | **Code is looked at** |
| Tests inputs and outputs | Tests internal logic and code paths |
| Coding knowledge not needed | Coding knowledge needed |

- **Alpha testing**: by the developer's own team, **inside the company**, before release.
- **Beta testing**: by **selected real users outside**, before the full release.
- People: **QA (Quality Assurance) engineer / software tester**.

## 18. Phase 6: Deployment
Make the finished app **available to real users** (the **production** environment).
- Activities: prepare production servers, configure the app, upload files, set up the database, configure the **domain name and DNS**, enable **HTTPS**, configure security, release and monitor.

| Strategy | How it works |
| --- | --- |
| Direct / big bang | Whole app released at once |
| Phased | Released in stages |
| Rolling | Servers updated one group at a time |
| **Blue-green** | Two identical environments; traffic switches to the new one |
| **Canary** | New version first goes to a **small group** of users |

- People: **DevOps engineer**, system administrator, release manager, developers, network administrator.
- **CI/CD** = Continuous Integration / Continuous Delivery (or Deployment): automatic build, test and release.

## 19. Phase 7: Maintenance
Keep the app working, secure and up to date after release: fix bugs, update software, improve speed, apply security patches, add features, monitor, back up, troubleshoot.

| Type | Meaning | Example |
| --- | --- | --- |
| **Corrective** | Fix errors found | Fix a login failure |
| **Adaptive** | Adjust to a changed environment | Update for a new OS or browser |
| **Perfective** | Improve or add features | Make reports faster |
| **Preventive** | Stop future problems | Clean up code, tighten security |

- People: support engineer, developers.

## 20. Roles in each ADLC phase
| Phase | Main roles | Responsibility |
| --- | --- | --- |
| Requirement analysis | **Business analyst**, system analyst | Collect and document requirements |
| Planning | **Project manager** | Schedule, budget, resources |
| Design | **Software architect**, UI/UX designer, database designer | Architecture, screens, database |
| Development | **Programmer / software developer** | Write and integrate code |
| Testing | **QA engineer / software tester** | Find defects, verify |
| Deployment | **DevOps engineer**, system administrator | Release to production |
| Maintenance | Support engineer, developer | Fix, update, improve |

**What each role does:**
- **Project manager**: runs the whole project; resources, deadlines, cost, team coordination, risks.
- **Business analyst**: talks to the customer, collects business requirements, writes requirement documents; **the bridge between business and technical teams**.
- **System analyst**: studies the existing system and requirements, proposes technical solutions, helps write system specifications.
- **Software architect**: designs the overall structure, picks technologies, defines components and how they communicate.
- **UI/UX designer**: designs screens, wireframes and prototypes; makes navigation easy.
- **Software developer**: writes code, builds modules, integrates parts, fixes programming errors.
- **Database administrator (DBA)**: creates and manages databases, access, **backups**, security and performance.
- **Tester / QA engineer**: writes **test cases**, runs tests, reports bugs, does regression testing.
- **DevOps engineer**: automates deployment, runs **CI/CD pipelines**, monitors infrastructure, links development and operations.
- **System administrator**: manages servers, operating systems, user accounts and server maintenance.
- **End user**: uses the app, gives feedback, takes part in **acceptance testing**, reports problems.

> **Remember:** Match the **job**, not the title: collecting requirements = business analyst; schedule = project manager; code = programmer; finding defects = tester; releasing = DevOps/release engineer.

## 21. SDLC, ADLC and development models
**SDLC** (Software Development Life Cycle) and **ADLC** (Application Development Life Cycle) overlap heavily: both go from planning to maintenance. Do not assume their phases are different.

**Waterfall model**: phases happen **one after another**; requirements fixed early; changes later are hard; good for stable requirements.

**Agile model**: **iterative and incremental**: small cycles, frequent releases, continuous customer feedback, flexible requirements.

| Scrum term | Meaning |
| --- | --- |
| **Sprint** | Fixed-length work cycle (usually 1–4 weeks) |
| **Product owner** | Owns the product backlog and priorities |
| **Scrum master** | Runs the Scrum process and removes obstacles |
| Development team | Builds the product increment |
| Product backlog | Ordered list of all work needed |
| Sprint backlog | Work chosen for this sprint |
| Daily scrum (stand-up) | Short daily meeting |

**Other models:**
- **Spiral**: risk-driven, repeated loops (Barry Boehm).
- **Prototype**: build an early model first to understand needs.
- **V-model**: each development phase has a matching test phase (verification and validation).
- **RAD**: Rapid Application Development.
- **DevOps**: development and operations working together with automation.

## 22. OpenStack
**OpenStack** is a **free, open-source cloud platform** used to **build and manage public and private clouds**, mainly **IaaS**. Started in **2010 by Rackspace and NASA**; now looked after by the OpenInfra Foundation; written mostly in **Python**.

In simple words: install OpenStack on your own physical servers, and users can create VMs through a web dashboard, like their own small AWS.

**Features:**
- Open source; modular (separate services); **IaaS**.
- Creates and manages VMs, storage and networks.
- Public and private clouds.
- **APIs** for automation; **CLI**.
- Many hypervisors (mainly KVM).
- Software-defined networking.
- Web dashboard (**Horizon**).

> **Trap:** OpenStack is **not** a programming language, an operating system or a hypervisor. It is a **cloud infrastructure management platform**.

## 23. OpenStack components
| Service | Component | Job |
| --- | --- | --- |
| **Compute** | **Nova** | Creates, schedules and manages **VMs (instances)** |
| **Networking** | **Neutron** | Virtual networks, subnets, routers, IPs, security groups |
| **Block storage** | **Cinder** | **Persistent volumes** (virtual disks) attached to VMs; snapshots |
| **Object storage** | **Swift** | Scalable storage for images, videos, documents, backups |
| **Image** | **Glance** | Stores and serves **VM images** (Ubuntu, Debian, Fedora) |
| **Identity** | **Keystone** | Users, **authentication**, projects, roles, tokens, service catalogue |
| **Dashboard** | **Horizon** | **Web GUI** to manage everything |
| **Orchestration** | **Heat** | Builds whole setups from **templates** (HOT templates) |
| **Telemetry** | **Ceilometer** | Collects **usage and metering** data (CPU, instance use) |
| Placement | Placement | Tracks CPU, RAM and disk inventory for scheduling |
| Bare metal | **Ironic** | Provisions **physical servers** |
| Shared file system | **Manila** | Shared file storage |
| Key manager | **Barbican** | Stores keys, passwords and certificates |
| Load balancer | **Octavia** | Load balancing as a service |
| DNS | **Designate** | DNS as a service |
| Database | **Trove** | Database as a Service |
| Containers | **Magnum** / **Zun** | Container orchestration clusters / containers |
| Alarms | **Aodh** | Alarms based on telemetry |
| Optimisation | Watcher | Resource optimisation |
| Instance HA | Masakari | Restarts failed instances |

> **Remember:** **Nova** = VM, **Neutron** = Network, **Cinder** = Block, **Swift** = Object, **Glance** = Image, **Keystone** = Identity, **Horizon** = Dashboard, **Heat** = Orchestration, **Ceilometer** = Telemetry.

## 24. OpenStack architecture and terms
Modular, distributed design. Services talk through **REST APIs**, and use a **message queue** (e.g. RabbitMQ) and a **database** (e.g. MySQL/MariaDB) inside.

| Node | Runs |
| --- | --- |
| **Controller node** | Keystone, Glance, Horizon, API services, database, message queue, scheduler |
| **Compute node** | Nova compute, the **hypervisor**, the VM instances, network agents |
| Network node | Routing, DHCP, external network access (Neutron agents) |
| Storage node | Block, object and shared file storage |

| Term | Meaning |
| --- | --- |
| **Instance** | A VM running in OpenStack |
| **Image** | Template (OS disk) used to start a VM |
| **Flavor** | VM size: **vCPUs, RAM and disk** |
| **Project** (old name **tenant**) | Group that owns resources |
| User / role | A person or service account / its permissions |
| **Security group** | **Virtual firewall** rules for instances |
| **Key pair** | Public/private keys for **SSH** login |
| **Floating IP** | **Public, externally reachable IP** attached to an instance |
| Volume | Persistent block storage (Cinder) |
| Snapshot | Point-in-time copy |
| Availability zone | Group of hosts for placement |
| Region | Separate OpenStack deployment area |
| Network / subnet / router | Virtual network / its IP range / joins networks and the outside |

## 25. Practicals 148–150: IaaS, PaaS and SaaS
**Practical 148 – IaaS (create and use a VM)**
- Needs: computer, Internet, cloud account (free tier/trial: AWS EC2, Azure VM, Google Compute Engine or an OpenStack lab), browser.
- Steps: create an account, open the console, choose the VM service (e.g. EC2), choose an **OS image** (Ubuntu), choose the **instance type** (CPU, RAM), add storage, choose the network and **security rules**, create or select an **SSH key pair**, **launch**, connect by **SSH** or the browser console.
- Install a web server: "sudo apt update" then "sudo apt install apache2 -y".
- Open the VM's **public IP** in a browser (with HTTP port 80 allowed): the Apache default page appears.
- Learn to: launch, size, network, connect, install software, **stop and terminate** the VM.

**Practical 149 – PaaS (deploy an app without managing servers)**
- Needs: Python, code editor, Git, a PaaS account (Render, Google App Engine, Heroku).
- Write a small Flask app (app.py) that returns "Welcome to Cloud Computing".
- Install: "pip install flask"; test locally: "python app.py".
- requirements.txt lists flask and gunicorn.
- Push the code to Git; create a web service; connect the repository; choose the **Python runtime**.
- Build command: "pip install -r requirements.txt". Start command: "gunicorn app:app".
- The platform builds and deploys; open the **deployment URL** to see the message.
- You write the code; the platform manages servers and runtime.

**Practical 150 – SaaS (use ready software)**
- Examples: **Google Docs, Google Sheets, Gmail, Canva**.
- Steps in Google Docs: sign in, new blank document, type and format, insert a table, **Share** with another user, set **Viewer / Commenter / Editor** permission, see changes saved automatically online.
- Learn: online documents, cloud storage, sharing and collaboration.

> **Trap:** Google Docs is **SaaS**, not IaaS or PaaS.

## 26. Practical 151: host a website in the cloud
**Web hosting** stores website files on a server and makes them reachable on the Internet. A website is HTML, CSS, JavaScript, images and other files.

| Term | Meaning |
| --- | --- |
| Web server | Software or computer that serves web pages (Apache, Nginx) |
| Domain name | Human-friendly address (example.com) |
| DNS | Turns domain names into IP addresses |
| HTTP / HTTPS | Web protocol / secure version using **TLS** |
| SSL/TLS certificate | Enables encrypted HTTPS |
| FTP / SFTP | File Transfer Protocol / SSH File Transfer Protocol for uploading |

**Types of hosting:** shared, VPS (Virtual Private Server), dedicated, cloud, static site hosting, managed hosting.

| Static website | Dynamic website |
| --- | --- |
| Same fixed files for everyone | Content changes per user or data |
| HTML, CSS, JavaScript are enough | Uses server-side code (Python, PHP, Java, Node.js) and databases |
| Simple, cheap hosting | Needs a backend |

**Steps on GitHub Pages (static site):**
- Create a GitHub account and a **new repository** (public).
- Create **index.html** (the default home page) with a heading and a paragraph.
- Upload it to the repository root.
- Go to **Settings → Pages**, choose the branch and root folder, save.
- Open the GitHub Pages URL: the page shows "Welcome to My Website".

**Other free static hosts:** Netlify, Cloudflare Pages, Vercel, Amazon S3 static website hosting.

> **Trap:** GitHub Pages hosts **static** sites only; it is not a VM service. The default home page file is **index.html**.

## 27. Practicals 152–153: ADLC phases and roles
**Project: School Attendance Management System**

| Phase | Work done | Role |
| --- | --- | --- |
| Requirement analysis | Find teacher, student and admin needs | Business analyst |
| Planning | Budget, time, resources, schedule | Project manager |
| Design | Architecture, screens, database | Software architect, UI/UX designer, database designer |
| Development | Write the code | Programmer |
| Testing | Check login, attendance and reports | Software tester |
| Deployment | Give the app to the school | DevOps engineer; system administrator manages servers |
| Maintenance | Fix errors, add improvements | Developer / support engineer |

Practise the same mapping for: library management, payroll, hospital management, online examination and student attendance systems.

## 28. Practical 154: create a VM using OpenStack
**Needs:** access to OpenStack, login, project permission, an image, a flavor, a network, a security group, a key pair (for SSH).

**Steps in the Horizon dashboard:**
- 1. Open the **Horizon** URL given by the administrator.
- 2. Log in with user name, password (and domain/project if asked).
- 3. Go to **Project → Compute → Instances**.
- 4. Click **Launch Instance**.
- 5. **Details**: instance name (e.g. COPA-VM), availability zone, count.
- 6. **Source**: pick an OS **image** (Ubuntu, Debian, Fedora).
- 7. **Flavor**: pick the size (e.g. 1 vCPU, 2 GB RAM, 20 GB disk).
- 8. **Networks**: choose a virtual network.
- 9. **Security groups**: allow only what is needed: **SSH 22, HTTP 80, HTTPS 443** (TCP).
- 10. **Key pair**: choose or create one; keep the private key safe.
- 11. Optional: volumes, user data, metadata, extra interfaces.
- 12. Click **Launch Instance**; Nova schedules and builds it.
- 13. Check the status on the Instances page: it should become **Active**.
- 14. Optional: **Associate Floating IP** for outside access.
- 15. Connect: "ssh -i mykey.pem ubuntu@FLOATING_IP" (user name depends on the image).

| State | Meaning |
| --- | --- |
| **BUILD** | Being created |
| **ACTIVE** | Running |
| **SHUTOFF** | Powered off |
| PAUSED | Paused in memory |
| SUSPENDED | State saved, not running |
| **ERROR** | Something failed |
| DELETED | Removed |

- Actions: launch, reboot (soft/hard), stop, start, suspend, resume, pause, unpause, resize, delete.
- A **Cinder volume** is separate from the instance and can **survive deletion** of the VM.

| CLI command | Does |
| --- | --- |
| openstack token issue | Shows a login token |
| openstack image list | Lists images |
| openstack flavor list | Lists flavors |
| openstack network list | Lists networks |
| openstack server list | Lists VMs |
| openstack server create | Creates a VM |
| openstack server show NAME | Shows VM details |
| openstack server delete NAME | Deletes a VM |
| openstack volume list | Lists volumes |

## 29. Full forms
| Short | Full form |
| --- | --- |
| IaaS / PaaS / SaaS / FaaS | Infrastructure / Platform / Software / Function as a Service |
| NIST | National Institute of Standards and Technology |
| VM / VMM | Virtual Machine / Virtual Machine Monitor (hypervisor) |
| KVM | Kernel-based Virtual Machine |
| API | Application Programming Interface |
| SLA | Service Level Agreement |
| CDN | Content Delivery Network |
| IAM | Identity and Access Management |
| MFA | Multi-Factor Authentication |
| AWS / EC2 / S3 | Amazon Web Services / Elastic Compute Cloud / Simple Storage Service |
| VPS | Virtual Private Server |
| SRS | Software Requirements Specification |
| SDLC / ADLC | Software / Application Development Life Cycle |
| HLD / LLD | High-Level Design / Low-Level Design |
| UI / UX | User Interface / User Experience |
| QA | Quality Assurance |
| UAT | User Acceptance Testing |
| CI / CD | Continuous Integration / Continuous Delivery (Deployment) |
| RAD | Rapid Application Development |
| DBA | Database Administrator |
| DBMS | Database Management System |
| SSH | Secure Shell (TCP port 22) |
| HTTP / HTTPS | Hypertext Transfer Protocol (80) / HTTP Secure (443) |
| DNS | Domain Name System |

## 30. Quick differences and traps
| This | vs that |
| --- | --- |
| IaaS gives infrastructure | PaaS gives a development platform; SaaS gives finished software |
| Public cloud: shared provider infrastructure | Private cloud: one organisation only |
| Hybrid: private + public joined | Community: shared by a group with common needs |
| Hybrid cloud | Multi-cloud = several providers |
| Block storage: virtual disks in blocks | Object storage: files as objects with metadata |
| Scalability: can change capacity | Elasticity: changes it automatically with demand |
| Authentication: who you are | Authorisation: what you may do |
| VM: virtualises hardware, own OS | Container: shares the host kernel, lighter |
| Type 1 hypervisor: on hardware | Type 2: on a host OS |
| Hypervisor manages VMs | OpenStack manages the whole cloud |
| Unit test: one part | Integration test: parts together |
| Alpha test: inside the company | Beta test: real users outside |
| Black box: no code seen | White box: code examined |
| HLD: overall design | LLD: module detail |
| Functional: what it does | Non-functional: how well it does it |
| Backup: copies for recovery | Replication: live extra copies kept in sync |
| Waterfall: one phase after another | Agile: short repeated sprints |

**Facts to memorise:**
- NIST: 5 characteristics, 3 service models, 4 deployment models.
- SRS is made in requirement analysis.
- Maintenance types: corrective, adaptive, perfective, preventive.
- Flavor = VM size; image = VM template; floating IP = public IP.
- SSH 22, HTTP 80, HTTPS 443.
`,
} as const;

export const CLOUD_COMPUTING_QUESTIONS: VIQuestion[] = [
  { q: 'What is the full form of IaaS?', o: ['Internet as a Service', 'Infrastructure as a Service', 'Information as a Service', 'Integration as a Service'], a: 1, why: 'IaaS = Infrastructure as a Service: virtual machines, storage and networks.', section: 'Service models: IaaS, PaaS, SaaS' },
  { q: 'Which cloud service model gives ready-to-use software to end users?', o: ['IaaS', 'PaaS', 'SaaS', 'FaaS'], a: 2, why: 'SaaS (Software as a Service) delivers finished applications such as Gmail and Google Docs.', section: 'Service models: IaaS, PaaS, SaaS' },
  { q: 'Which of these is one of the five essential characteristics of cloud computing (NIST)?', o: ['Manual resource allocation only', 'Resource pooling', 'No network access', 'Fixed capacity only'], a: 1, why: 'The five are on-demand self-service, broad network access, resource pooling, rapid elasticity and measured service.', section: 'Five essential characteristics (NIST)' },
  { q: 'Which deployment model is dedicated to a single organisation?', o: ['Public', 'Private', 'Community', 'Hybrid'], a: 1, why: 'A private cloud serves one organisation only, with more control and its own security policies.', section: 'Deployment models' },
  { q: 'A developer wants to deploy code without managing the server or OS. Which model suits best?', o: ['IaaS', 'PaaS', 'SaaS', 'Private cloud'], a: 1, why: 'PaaS gives a ready platform and runtime, so the developer only brings the code.', section: 'Service models: IaaS, PaaS, SaaS' },
  { q: 'Which OpenStack service provides object storage?', o: ['Cinder', 'Swift', 'Nova', 'Neutron'], a: 1, why: 'Swift = object storage. Cinder is block storage, Nova is compute and Neutron is networking.', section: 'OpenStack components' },
  { q: 'Which OpenStack component manages virtual machine instances?', o: ['Keystone', 'Horizon', 'Nova', 'Glance'], a: 2, why: 'Nova is the compute service that creates, schedules and manages VMs.', section: 'OpenStack components' },
  { q: 'Which OpenStack component handles identity and authentication?', o: ['Heat', 'Keystone', 'Swift', 'Cinder'], a: 1, why: 'Keystone manages users, projects, roles and tokens.', section: 'OpenStack components' },
  { q: 'Which component provides the OpenStack web dashboard?', o: ['Horizon', 'Glance', 'Nova', 'Placement'], a: 0, why: 'Horizon is the web GUI used to launch instances and manage resources.', section: 'OpenStack components' },
  { q: 'Which OpenStack component stores and serves VM images?', o: ['Neutron', 'Cinder', 'Glance', 'Heat'], a: 2, why: 'Glance is the image service (Ubuntu, Debian, Fedora images).', section: 'OpenStack components' },
  { q: 'Which OpenStack service provides persistent block storage volumes?', o: ['Swift', 'Cinder', 'Nova', 'Keystone'], a: 1, why: 'Cinder gives volumes (virtual disks) that attach to VMs and can outlive them.', section: 'OpenStack components' },
  { q: 'Which OpenStack service manages virtual networks, subnets and routers?', o: ['Neutron', 'Nova', 'Glance', 'Horizon'], a: 0, why: 'Neutron is networking as a service.', section: 'OpenStack components' },
  { q: 'Which document records the software requirements?', o: ['SRS', 'SLA', 'HTML', 'DNS'], a: 0, why: 'SRS = Software Requirements Specification, made in the requirement analysis phase. SLA is a service agreement.', section: 'Phase 1: Requirement analysis' },
  { q: 'In which ADLC phase is the source code written?', o: ['Design', 'Testing', 'Development', 'Planning'], a: 2, why: 'Development (coding) is the 4th phase, after requirements, planning and design.', section: 'Phase 4: Development (coding)' },
  { q: 'Who is responsible for the project schedule and resource allocation?', o: ['Programmer', 'Project manager', 'Tester', 'Database administrator'], a: 1, why: 'The project manager plans time, cost, resources and risks.', section: 'Roles in each ADLC phase' },
  { q: 'Which testing checks a single function or component on its own?', o: ['System testing', 'Unit testing', 'Acceptance testing', 'Regression testing'], a: 1, why: 'Unit testing tests the smallest parts separately, e.g. one login function.', section: 'Phase 5: Testing' },
  { q: 'Which testing checks that new changes have not broken features that worked before?', o: ['Regression testing', 'Unit testing', 'Alpha testing', 'Usability testing'], a: 0, why: 'Regression testing re-runs old tests after a change.', section: 'Phase 5: Testing' },
  { q: 'Testing by selected real users outside the company before the full release is called:', o: ['Unit testing', 'Beta testing', 'White box testing', 'Integration testing'], a: 1, why: 'Beta testing is by outside users; alpha testing is by the company\'s own team.', section: 'Phase 5: Testing' },
  { q: 'Which maintenance type changes software to suit a new environment, such as a new OS?', o: ['Corrective', 'Adaptive', 'Perfective', 'Preventive'], a: 1, why: 'Adaptive maintenance adapts to environment changes. Corrective fixes bugs, perfective improves, preventive avoids future problems.', section: 'Phase 7: Maintenance' },
  { q: 'Which deployment model joins two or more distinct clouds, such as private and public?', o: ['Public', 'Private', 'Hybrid', 'Community'], a: 2, why: 'A hybrid cloud combines different cloud infrastructures so data and apps can move between them.', section: 'Deployment models' },
  { q: 'Which of these is a Type 2 (hosted) hypervisor?', o: ['VMware ESXi', 'Xen', 'Oracle VirtualBox', 'Microsoft Hyper-V'], a: 2, why: 'VirtualBox runs as an app on a host OS. ESXi, Xen and Hyper-V run directly on hardware (Type 1).', section: 'Virtualisation and hypervisors' },
  { q: 'Which file is normally the home page of a basic website?', o: ['home.docx', 'index.html', 'main.xlsx', 'default.txt'], a: 1, why: 'Web servers and GitHub Pages open index.html by default.', section: 'Practical 151: host a website in the cloud' },
  { q: 'Which protocol is used for secure remote login to a Linux VM?', o: ['HTTP', 'FTP', 'SSH', 'SMTP'], a: 2, why: 'SSH (Secure Shell) uses TCP port 22 and a key pair.', section: 'Practical 154: create a VM using OpenStack' },
  { q: 'Which OpenStack component handles orchestration with templates?', o: ['Heat', 'Nova', 'Swift', 'Keystone'], a: 0, why: 'Heat builds whole setups (VMs, networks, volumes) from templates.', section: 'OpenStack components' },
  { q: 'Which OpenStack component collects usage and metering (telemetry) data?', o: ['Glance', 'Ceilometer', 'Horizon', 'Ironic'], a: 1, why: 'Ceilometer collects telemetry such as CPU and instance usage. Ironic is for bare-metal servers.', section: 'OpenStack components' },
  { q: 'What is a "flavor" in OpenStack?', o: ['An operating system image', 'The VM size: vCPUs, RAM and disk', 'A network firewall', 'An authentication token'], a: 1, why: 'A flavor defines the resources of an instance. The OS comes from the image.', section: 'OpenStack architecture and terms' },
  { q: 'What is a floating IP used for in OpenStack?', o: ['Encrypting a disk', 'Giving an instance an externally reachable IP address', 'Storing VM images', 'Creating a database'], a: 1, why: 'A floating IP is a public address associated with an instance for outside access.', section: 'OpenStack architecture and terms' },
  { q: 'Which of these is a PaaS example?', o: ['Google App Engine', 'Gmail', 'Google Docs', 'A physical server'], a: 0, why: 'Google App Engine runs your code on a managed platform. Gmail and Docs are SaaS.', section: 'Service models: IaaS, PaaS, SaaS' },
  { q: 'Which of these is an example of SaaS?', o: ['Amazon EC2', 'Google Docs', 'KVM', 'OpenStack Nova'], a: 1, why: 'Google Docs is ready software in the browser. EC2 is IaaS; KVM is a hypervisor.', section: 'Service models: IaaS, PaaS, SaaS' },
  { q: 'In IaaS, who manages the operating system of the virtual machine?', o: ['The cloud provider', 'The customer', 'The hypervisor vendor', 'No one'], a: 1, why: 'In IaaS the provider runs hardware and virtualisation; the customer manages the OS, apps and data.', section: 'Service models: IaaS, PaaS, SaaS' },
  { q: 'Several government departments share a cloud built for their common security rules. This is a:', o: ['Public cloud', 'Private cloud', 'Community cloud', 'Hybrid cloud'], a: 2, why: 'A community cloud is shared by organisations with common requirements.', section: 'Deployment models' },
  { q: '"Paying only for the storage used or the hours a server runs" describes which NIST characteristic?', o: ['Measured service', 'Broad network access', 'On-demand self-service', 'Resource pooling'], a: 0, why: 'Measured service means use is metered, monitored and billed.', section: 'Five essential characteristics (NIST)' },
  { q: 'Difficulty moving to another cloud provider because of its technology or data formats is called:', o: ['Elasticity', 'Vendor lock-in', 'Multi-tenancy', 'Provisioning'], a: 1, why: 'Vendor lock-in is a key drawback of cloud computing.', section: 'Benefits and drawbacks' },
  { q: 'Which is the correct order of ADLC phases?', o: ['Design, requirements, coding, testing', 'Requirements, planning, design, development, testing, deployment, maintenance', 'Planning, coding, design, testing', 'Coding, testing, requirements, deployment'], a: 1, why: 'Requirements come first and maintenance last; coding is the 4th phase.', section: 'Application Development Life Cycle (ADLC)' },
  { q: 'Which design describes the internals of each module, such as algorithms, classes and table details?', o: ['High-Level Design', 'Low-Level Design', 'SRS', 'Project plan'], a: 1, why: 'LLD = detail of each module. HLD = overall system architecture.', section: 'Phase 3: Design' },
  { q: '"The application should respond within 2 seconds" is which kind of requirement?', o: ['Functional', 'Non-functional', 'Legal', 'Economic'], a: 1, why: 'Non-functional requirements describe how well the system works (speed, security, reliability).', section: 'Phase 1: Requirement analysis' },
  { q: 'Which testing method examines the internal code and logic?', o: ['Black box testing', 'White box testing', 'Beta testing', 'Acceptance testing'], a: 1, why: 'White box testing looks inside the code; black box only checks inputs and outputs.', section: 'Phase 5: Testing' },
  { q: 'Releasing a new version first to a small group of users is which deployment strategy?', o: ['Big bang', 'Canary', 'Blue-green', 'Waterfall'], a: 1, why: 'Canary releases go to a small group first; blue-green switches traffic between two environments.', section: 'Phase 6: Deployment' },
  { q: 'Who acts as the bridge between the customer\'s business needs and the technical team?', o: ['Business analyst', 'Database administrator', 'System administrator', 'Tester'], a: 0, why: 'The business analyst collects requirements and explains them to the technical team.', section: 'Roles in each ADLC phase' },
  { q: 'In Scrum, a fixed-length development cycle is called a:', o: ['Backlog', 'Sprint', 'Stand-up', 'Milestone'], a: 1, why: 'A sprint usually lasts 1–4 weeks. The daily stand-up is the daily scrum meeting.', section: 'SDLC, ADLC and development models' },
  { q: 'Which OpenStack component provisions physical (bare-metal) servers?', o: ['Ironic', 'Manila', 'Trove', 'Octavia'], a: 0, why: 'Ironic = bare metal. Manila = shared files, Trove = databases, Octavia = load balancing.', section: 'OpenStack components' },
  { q: 'In the Horizon dashboard, where do you click "Launch Instance"?', o: ['Identity → Users', 'Project → Compute → Instances', 'Admin → System → Defaults', 'Project → Network → Routers'], a: 1, why: 'Instances are launched from Project → Compute → Instances.', section: 'Practical 154: create a VM using OpenStack' },
  { q: 'What status does an OpenStack instance show when it is running normally?', o: ['BUILD', 'ACTIVE', 'SHUTOFF', 'ERROR'], a: 1, why: 'BUILD while being created, ACTIVE when running, SHUTOFF when powered off.', section: 'Practical 154: create a VM using OpenStack' },
  { q: 'Which statement about OpenStack is correct?', o: ['It is a hypervisor', 'It is an open-source platform to build and manage clouds', 'It is a programming language', 'It is a paid SaaS product'], a: 1, why: 'OpenStack is free, open-source cloud management software (mainly IaaS) that uses hypervisors such as KVM.', section: 'OpenStack' },
  { q: 'Which is the difference between authentication and authorisation?', o: ['They are the same', 'Authentication checks who you are; authorisation decides what you may do', 'Authorisation checks who you are; authentication decides what you may do', 'Both only encrypt data'], a: 1, why: 'Login proves identity (authentication); permissions decide access (authorisation).', section: 'Cloud security' },
  { q: 'Which AWS service is the standard example of IaaS?', o: ['Amazon EC2', 'Amazon S3 Glacier', 'Gmail', 'Salesforce'], a: 0, why: 'EC2 (Elastic Compute Cloud) rents virtual machines. S3 is object storage.', section: 'Major cloud providers' },
  { q: 'Where do cloud services actually run?', o: ['Nowhere: the cloud has no hardware', 'In physical data centres full of servers', 'Only on the user\'s own PC', 'Only in satellites'], a: 1, why: 'The cloud is rented capacity in real data centres run by the provider.', section: 'What is cloud computing?' },
  { q: 'Which is a deployment model rather than a service model?', o: ['IaaS', 'PaaS', 'Hybrid cloud', 'SaaS'], a: 2, why: 'Service models: IaaS, PaaS, SaaS. Deployment models: public, private, hybrid, community.', section: 'Two ways to classify clouds' },
  { q: 'Which type of cloud storage is attached to a virtual machine as its virtual hard disk?', o: ['Object storage', 'Block storage', 'Archive storage', 'CDN'], a: 1, why: 'Block storage (AWS EBS, OpenStack Cinder) acts as a VM disk. Object storage (S3, Swift) keeps files in buckets.', section: 'Resources available in the cloud' },
  { q: 'What is an SLA in cloud computing?', o: ['Software Licence Agreement', 'Service Level Agreement: the promised uptime and service terms', 'Secure Login Access', 'System Load Analyser'], a: 1, why: 'An SLA is the contract stating the uptime and service levels the provider promises.', section: 'Cloud terminology' },
  { q: 'Which term means many customers share the same cloud infrastructure?', o: ['Multi-tenancy', 'Elasticity', 'Provisioning', 'Fog computing'], a: 0, why: 'Multi-tenancy: one infrastructure serves many customers, each kept separate.', section: 'Cloud terminology' },
  { q: 'Which feasibility study checks whether a project is financially worth doing?', o: ['Technical', 'Economic', 'Operational', 'Schedule'], a: 1, why: 'Economic feasibility is the cost-benefit check. Technical asks if the technology exists; operational asks if people will use it.', section: 'Phase 2: Planning and feasibility' },
  { q: 'In the PaaS practical, which start command runs the Flask app on the platform?', o: ['python setup.py', 'gunicorn app:app', 'sudo apt install apache2', 'npm start'], a: 1, why: 'Build: pip install -r requirements.txt; start: gunicorn app:app. Apache install belongs to the IaaS VM practical.', section: 'Practicals 148–150: IaaS, PaaS and SaaS' },
  { q: "Cloud computing moves spending mostly from:", o: ["OpEx to CapEx", "CapEx (big upfront purchase) to OpEx (pay as you go)", "Hardware to more hardware", "Salaries to licences"], a: 1, why: "Instead of buying servers upfront, you pay for what you use.", section: "What is cloud computing?" },
  { q: "Using Google Drive on a laptop, phone and tablet shows which NIST characteristic?", o: ["Measured service", "Broad network access", "Resource pooling", "Rapid elasticity"], a: 1, why: "Broad network access = available over the network from many kinds of devices.", section: "Five essential characteristics (NIST)" },
  { q: "Adding more servers automatically during an online sale shows which characteristic?", o: ["Rapid elasticity", "On-demand self-service", "Measured service", "Broad network access"], a: 0, why: "Rapid elasticity grows or shrinks resources quickly with demand.", section: "Five essential characteristics (NIST)" },
  { q: "Creating a VM yourself from a cloud dashboard without calling the provider is:", o: ["Resource pooling", "On-demand self-service", "Multi-cloud", "Vendor lock-in"], a: 1, why: "On-demand self-service: users provision resources themselves.", section: "Five essential characteristics (NIST)" },
  { q: "How many deployment models does NIST define?", o: ["3", "4", "5", "7"], a: 1, why: "Public, private, hybrid and community. NIST also has 3 service models and 5 characteristics.", section: "Five essential characteristics (NIST)" },
  { q: "Which is a drawback of cloud computing?", o: ["Global reach", "Needs an Internet connection", "Automatic updates", "Faster deployment"], a: 1, why: "Without Internet the cloud cannot be reached; other drawbacks include lock-in and outages.", section: "Benefits and drawbacks" },
  { q: "Charges for moving data out of a cloud provider are called:", o: ["Ingress fees", "Egress costs", "SLA fees", "Licence fees"], a: 1, why: "Data transfer (egress) costs can cause surprise bills.", section: "Benefits and drawbacks" },
  { q: "A company uses both AWS and Azure for different services. This is:", o: ["Hybrid cloud", "Multi-cloud", "Community cloud", "Private cloud"], a: 1, why: "Multi-cloud = more than one provider; hybrid = private + public joined.", section: "Deployment models" },
  { q: "A bank keeps customer records in its own private cloud and runs its website on a public cloud. This is:", o: ["Public cloud", "Hybrid cloud", "Community cloud", "Multi-tenant cloud"], a: 1, why: "Private and public clouds joined together form a hybrid cloud.", section: "Deployment models" },
  { q: "Which deployment model usually has the lowest starting cost?", o: ["Private cloud", "Public cloud", "Community cloud", "On-premises"], a: 1, why: "Public cloud uses shared provider resources with pay-as-you-go pricing.", section: "Deployment models" },
  { q: "In PaaS, who manages the operating system and runtime?", o: ["The customer", "The provider", "The end user", "Nobody"], a: 1, why: "PaaS: provider runs OS and runtime; you bring code and data.", section: "Service models: IaaS, PaaS, SaaS" },
  { q: "Which service model gives the customer the MOST control?", o: ["SaaS", "PaaS", "IaaS", "FaaS"], a: 2, why: "IaaS: you manage OS, runtime, apps and data.", section: "Service models: IaaS, PaaS, SaaS" },
  { q: "The main user of PaaS is the:", o: ["End user", "Developer", "Network engineer", "Accountant"], a: 1, why: "PaaS is a development platform; SaaS is for end users; IaaS for system admins.", section: "Service models: IaaS, PaaS, SaaS" },
  { q: "AWS Lambda, which runs code without managing servers, is an example of:", o: ["IaaS", "FaaS (serverless)", "DBaaS", "SaaS"], a: 1, why: "Function as a Service runs individual functions on demand.", section: "Service models: IaaS, PaaS, SaaS" },
  { q: "Which storage keeps files as objects with metadata inside buckets?", o: ["Block storage", "Object storage", "File storage", "RAM"], a: 1, why: "Object storage, e.g. AWS S3 and OpenStack Swift.", section: "Resources available in the cloud" },
  { q: "A Content Delivery Network (CDN) is used to:", o: ["Encrypt passwords", "Keep copies of content near users for faster delivery", "Create VMs", "Write code"], a: 1, why: "A CDN serves cached content from locations close to users.", section: "Cloud terminology" },
  { q: "What is the difference between scalability and elasticity?", o: ["They are the same", "Scalability is the ability to change capacity; elasticity changes it automatically and quickly with demand", "Elasticity is manual; scalability is automatic", "Scalability applies only to storage"], a: 1, why: "Elasticity is automatic, fast scaling.", section: "Cloud terminology" },
  { q: "Packing an application with its dependencies, for example with Docker, is called:", o: ["Virtualisation", "Containerisation", "Provisioning", "Load balancing"], a: 1, why: "Containerisation bundles an app with what it needs to run.", section: "Cloud terminology" },
  { q: "Processing data close to where it is created, such as on a factory sensor gateway, is:", o: ["Edge computing", "Fog computing", "Cloud migration", "Serverless"], a: 0, why: "Edge = near the source; fog = a layer between edge and the central cloud.", section: "Cloud terminology" },
  { q: "Spreading incoming traffic over several servers is called:", o: ["Auto scaling", "Load balancing", "Provisioning", "Replication"], a: 1, why: "A load balancer shares requests among servers.", section: "Cloud terminology" },
  { q: "Which hypervisor runs directly on the hardware?", o: ["Type 1 (bare-metal)", "Type 2 (hosted)", "Container engine", "Browser"], a: 0, why: "Type 1 runs on hardware (ESXi, Hyper-V, Xen, KVM); Type 2 runs on a host OS.", section: "Virtualisation and hypervisors" },
  { q: "Which hypervisor is most commonly used under OpenStack?", o: ["VirtualBox", "KVM", "VMware Workstation", "Docker"], a: 1, why: "KVM (Kernel-based Virtual Machine) is built into Linux.", section: "Virtualisation and hypervisors" },
  { q: "How does a container differ from a virtual machine?", o: ["A container has its own full guest OS", "A container shares the host OS kernel and is lighter", "Containers are slower to start", "Containers need a Type 2 hypervisor"], a: 1, why: "VMs virtualise hardware with their own OS; containers share the kernel.", section: "Virtualisation and hypervisors" },
  { q: "Which tool manages containers at large scale?", o: ["Kubernetes", "VirtualBox", "Hyper-V", "Git"], a: 0, why: "Kubernetes orchestrates Docker-style containers.", section: "Virtualisation and hypervisors" },
  { q: "Virtual desktops delivered from a server (VDI) are an example of:", o: ["Server virtualisation", "Desktop virtualisation", "Network virtualisation", "Storage virtualisation"], a: 1, why: "VDI = desktop virtualisation.", section: "Virtualisation and hypervisors" },
  { q: "In the shared responsibility model, who secures the customer's data and account settings?", o: ["The provider", "The customer", "The government", "The hypervisor"], a: 1, why: "Provider secures the cloud itself; customer secures what they put in it.", section: "Cloud security" },
  { q: "HTTPS protects data:", o: ["At rest", "In transit", "Only in backups", "Only on USB drives"], a: 1, why: "TLS encrypts data moving over the network; encryption at rest protects stored data.", section: "Cloud security" },
  { q: "A storage bucket accidentally left open to the public is an example of:", o: ["DDoS", "Misconfiguration", "Vendor lock-in", "Elasticity"], a: 1, why: "Misconfigured storage is a common cloud security threat.", section: "Cloud security" },
  { q: "Which AWS service is object storage?", o: ["EC2", "S3", "Lambda", "RDS"], a: 1, why: "S3 = Simple Storage Service; EC2 = VMs; Lambda = serverless; RDS = databases.", section: "Major cloud providers" },
  { q: "Google App Engine is offered by which provider?", o: ["AWS", "Google Cloud", "Microsoft Azure", "IBM"], a: 1, why: "App Engine is Google Cloud's PaaS.", section: "Major cloud providers" },
  { q: "Which is the FIRST phase of the ADLC?", o: ["Coding", "Design", "Requirement analysis", "Testing"], a: 2, why: "Requirement analysis comes first; coding is the 4th phase.", section: "Application Development Life Cycle (ADLC)" },
  { q: "How many phases does the ADLC have in these notes?", o: ["5", "6", "7", "9"], a: 2, why: "Requirement analysis, planning, design, development, testing, deployment, maintenance.", section: "Application Development Life Cycle (ADLC)" },
  { q: "\"Teachers can mark attendance\" is which kind of requirement?", o: ["Functional", "Non-functional", "Legal", "Economic"], a: 0, why: "Functional = what the app must do; non-functional = how well.", section: "Phase 1: Requirement analysis" },
  { q: "Which feasibility checks whether people in the organisation will actually use the system?", o: ["Technical", "Economic", "Operational", "Schedule"], a: 2, why: "Operational feasibility asks if it will work in the organisation.", section: "Phase 2: Planning and feasibility" },
  { q: "Which document is the main output of the planning phase?", o: ["SRS", "Project plan", "Test cases", "Source code"], a: 1, why: "Planning produces the project plan; requirement analysis produces the SRS.", section: "Phase 2: Planning and feasibility" },
  { q: "Which design shows the overall system: main modules, architecture and technology choice?", o: ["LLD", "HLD", "UX", "Unit test"], a: 1, why: "High-Level Design = big picture; Low-Level Design = module detail.", section: "Phase 3: Design" },
  { q: "Who designs screens, wireframes and prototypes?", o: ["DBA", "UI/UX designer", "DevOps engineer", "Tester"], a: 1, why: "The UI/UX designer makes navigation easy and screens clear.", section: "Phase 3: Design" },
  { q: "Which tool is used for version control during development?", o: ["Git", "Excel", "Horizon", "Glance"], a: 0, why: "Git (with GitHub) tracks code changes.", section: "Phase 4: Development (coding)" },
  { q: "HTML, CSS and JavaScript are used mainly for the:", o: ["Backend", "Frontend", "Database", "Hypervisor"], a: 1, why: "Frontend = what the user sees; backend = server logic (Python, Java, PHP, Node.js).", section: "Phase 4: Development (coding)" },
  { q: "Testing that the login module works correctly with the database is:", o: ["Unit testing", "Integration testing", "Acceptance testing", "Alpha testing"], a: 1, why: "Integration testing checks modules working together.", section: "Phase 5: Testing" },
  { q: "What is the correct order of testing levels?", o: ["System, unit, integration, acceptance", "Unit, integration, system, acceptance", "Acceptance, system, integration, unit", "Integration, unit, acceptance, system"], a: 1, why: "Unit → integration → system → acceptance.", section: "Phase 5: Testing" },
  { q: "Testing done by the developer's own team inside the company before release is:", o: ["Beta testing", "Alpha testing", "UAT", "Regression"], a: 1, why: "Alpha = in-house; beta = real users outside.", section: "Phase 5: Testing" },
  { q: "Black box testing:", o: ["Examines the source code", "Tests inputs and outputs without looking at the code", "Needs deep coding knowledge", "Is done only by developers"], a: 1, why: "Black box: code not seen. White box: code examined.", section: "Phase 5: Testing" },
  { q: "Two identical environments where traffic is switched to the new one is which deployment strategy?", o: ["Canary", "Blue-green", "Big bang", "Rolling"], a: 1, why: "Blue-green keeps old and new side by side and switches traffic.", section: "Phase 6: Deployment" },
  { q: "What does CI/CD stand for?", o: ["Cloud Integration / Cloud Delivery", "Continuous Integration / Continuous Delivery (Deployment)", "Code Inspection / Code Design", "Central Infrastructure / Central Data"], a: 1, why: "CI/CD automates building, testing and releasing.", section: "Phase 6: Deployment" },
  { q: "Making reports faster or adding a new feature after release is which maintenance type?", o: ["Corrective", "Adaptive", "Perfective", "Preventive"], a: 2, why: "Perfective = improve or add features.", section: "Phase 7: Maintenance" },
  { q: "Fixing a login failure reported by users is which maintenance type?", o: ["Corrective", "Adaptive", "Perfective", "Preventive"], a: 0, why: "Corrective maintenance fixes errors.", section: "Phase 7: Maintenance" },
  { q: "Who writes test cases and reports bugs?", o: ["Project manager", "QA engineer / tester", "Business analyst", "Architect"], a: 1, why: "The tester / QA engineer finds and reports defects.", section: "Roles in each ADLC phase" },
  { q: "Who manages databases, access, backups and performance?", o: ["DBA (Database Administrator)", "UI designer", "Product owner", "Scrum master"], a: 0, why: "The DBA looks after databases.", section: "Roles in each ADLC phase" },
  { q: "Who automates deployment and runs CI/CD pipelines?", o: ["DevOps engineer", "Business analyst", "End user", "UX designer"], a: 0, why: "DevOps links development and operations with automation.", section: "Roles in each ADLC phase" },
  { q: "Which model completes phases one after another with fixed early requirements?", o: ["Agile", "Waterfall", "Spiral", "DevOps"], a: 1, why: "Waterfall is sequential; Agile is iterative.", section: "SDLC, ADLC and development models" },
  { q: "Which development model is risk-driven with repeated loops?", o: ["Waterfall", "Spiral", "RAD", "V-model"], a: 1, why: "The Spiral model (Barry Boehm) focuses on risk.", section: "SDLC, ADLC and development models" },
  { q: "In Scrum, who removes obstacles and runs the process?", o: ["Product owner", "Scrum master", "Project manager", "Tester"], a: 1, why: "The Scrum master runs Scrum; the product owner owns the backlog.", section: "SDLC, ADLC and development models" },
  { q: "Which model pairs each development phase with a matching test phase?", o: ["V-model", "Spiral", "Prototype", "Big bang"], a: 0, why: "V-model = verification and validation.", section: "SDLC, ADLC and development models" },
  { q: "OpenStack was started in 2010 by:", o: ["Google and IBM", "Rackspace and NASA", "Microsoft and Oracle", "Amazon and Intel"], a: 1, why: "Rackspace and NASA started it; it is written mostly in Python.", section: "OpenStack" },
  { q: "OpenStack mainly provides which service model?", o: ["SaaS", "PaaS", "IaaS", "DBaaS only"], a: 2, why: "OpenStack builds IaaS clouds of VMs, storage and networks.", section: "OpenStack" },
  { q: "Which OpenStack component provides load balancing as a service?", o: ["Octavia", "Trove", "Barbican", "Designate"], a: 0, why: "Octavia = load balancer; Trove = database; Barbican = keys; Designate = DNS.", section: "OpenStack components" },
  { q: "Which OpenStack component stores keys, passwords and certificates?", o: ["Keystone", "Barbican", "Swift", "Heat"], a: 1, why: "Barbican is the key manager; Keystone handles identity.", section: "OpenStack components" },
  { q: "Which OpenStack component offers Database as a Service?", o: ["Trove", "Manila", "Ironic", "Aodh"], a: 0, why: "Trove = DBaaS.", section: "OpenStack components" },
  { q: "Which OpenStack component provides shared file systems?", o: ["Cinder", "Manila", "Swift", "Glance"], a: 1, why: "Manila = shared file storage; Cinder = block; Swift = object.", section: "OpenStack components" },
  { q: "Which OpenStack node runs the hypervisor and the VM instances?", o: ["Controller node", "Compute node", "Storage node", "Network node"], a: 1, why: "Compute nodes run Nova compute, the hypervisor and the VMs.", section: "OpenStack architecture and terms" },
  { q: "In OpenStack, what is a security group?", o: ["A user group", "Virtual firewall rules for instances", "A storage pool", "A backup schedule"], a: 1, why: "Security groups allow or block traffic to instances.", section: "OpenStack architecture and terms" },
  { q: "What was the old name for an OpenStack project?", o: ["Tenant", "Region", "Flavor", "Zone"], a: 0, why: "Project was earlier called tenant.", section: "OpenStack architecture and terms" },
  { q: "Which message queue is commonly used inside OpenStack?", o: ["RabbitMQ", "Kafka only", "Redis Pub/Sub only", "SMTP"], a: 0, why: "OpenStack services use a message queue such as RabbitMQ.", section: "OpenStack architecture and terms" },
  { q: "In the IaaS practical, which command installs the Apache web server on Ubuntu?", o: ["pip install apache", "sudo apt install apache2 -y", "npm install apache", "yum get web"], a: 1, why: "After sudo apt update, run sudo apt install apache2 -y.", section: "Practicals 148–150: IaaS, PaaS and SaaS" },
  { q: "In Google Docs sharing, which permission lets someone add comments but not edit?", o: ["Viewer", "Commenter", "Editor", "Owner"], a: 1, why: "Viewer = read; Commenter = comment; Editor = change.", section: "Practicals 148–150: IaaS, PaaS and SaaS" },
  { q: "GitHub Pages can host:", o: ["Virtual machines", "Static websites only", "Databases", "Dynamic PHP sites"], a: 1, why: "GitHub Pages serves static HTML, CSS and JavaScript.", section: "Practical 151: host a website in the cloud" },
  { q: "Which hosting type gives you a virtual server of your own on shared hardware?", o: ["Shared hosting", "VPS", "Static hosting", "SaaS"], a: 1, why: "VPS = Virtual Private Server.", section: "Practical 151: host a website in the cloud" },
  { q: "In the attendance-system practical, who manages the servers after deployment?", o: ["Business analyst", "System administrator", "UI designer", "Tester"], a: 1, why: "The system administrator manages servers; DevOps releases the app.", section: "Practicals 152–153: ADLC phases and roles" },
  { q: "Which security group ports are opened for SSH and web access to a new OpenStack VM?", o: ["21, 25, 110", "22, 80, 443", "23, 53, 3389", "8080 only"], a: 1, why: "SSH 22, HTTP 80, HTTPS 443.", section: "Practical 154: create a VM using OpenStack" },
  { q: "Which OpenStack CLI command lists your VMs?", o: ["openstack image list", "openstack server list", "openstack flavor list", "openstack volume list"], a: 1, why: "Servers are VMs: openstack server list.", section: "Practical 154: create a VM using OpenStack" },
  { q: "What happens to a Cinder volume when its VM is deleted?", o: ["It is always deleted", "It can survive and be attached to another VM", "It turns into an image", "It moves to Swift"], a: 1, why: "Volumes are persistent and separate from the instance.", section: "Practical 154: create a VM using OpenStack" },
  { q: "What is the full form of EC2?", o: ["Elastic Compute Cloud", "Enterprise Cloud Computer", "Elastic Container Cluster", "External Compute Core"], a: 0, why: "Amazon EC2 = Elastic Compute Cloud.", section: "Full forms" },
  { q: "What does UAT stand for?", o: ["Unified Access Testing", "User Acceptance Testing", "Unit Automation Test", "Uptime Assurance Test"], a: 1, why: "UAT = User Acceptance Testing.", section: "Full forms" },
  { q: "Which statement is correct?", o: ["A hypervisor manages the whole cloud; OpenStack runs one VM", "A hypervisor runs VMs; OpenStack manages the whole cloud", "They are the same thing", "OpenStack is a Type 2 hypervisor"], a: 1, why: "OpenStack uses hypervisors such as KVM underneath.", section: "Quick differences and traps" },
  { q: "Backup differs from replication because replication:", o: ["Is never used in the cloud", "Keeps live extra copies in sync", "Deletes old data", "Only works offline"], a: 1, why: "Backup = copies for recovery; replication = live synchronised copies.", section: "Quick differences and traps" },
];
