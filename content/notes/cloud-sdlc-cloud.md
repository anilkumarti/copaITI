> **Exam focus:** About **2 of the 100 questions** are on cloud computing and big data. The papers asked **Hadoop** (the framework that stores and processes very large data on many ordinary computers). Also expect **IaaS / PaaS / SaaS with examples**, **public / private / hybrid cloud**, **virtualisation** and the **features of cloud**.

## 1. Understand the topic
**Cloud computing** means using computing services (servers, storage, databases, software) **over the internet, on demand, paying only for what you use**, instead of buying and running your own machines.

```
 You (browser / app)  ──internet──▶  Provider's data centres
                                     (servers, storage, software)
```

**Five essential features** (NIST definition):
| Feature | Meaning |
| --- | --- |
| **On-demand self-service** | Get resources yourself, any time, without calling anyone |
| **Broad network access** | Use from any device over the internet |
| **Resource pooling** | Many customers share the same hardware (**multi-tenancy**) |
| **Rapid elasticity** | Grows or shrinks quickly with demand |
| **Measured service** | Use is metered: **pay as you go** |

**Benefits:** no large upfront cost (capital expense becomes operating expense), scalability, access from anywhere, automatic backups and updates.
**Concerns:** needs internet, data privacy and security, dependence on one provider (**vendor lock-in**), downtime.

## 2. Service models
```
 SaaS  → you just use the software          (most managed for you)
 PaaS  → you bring the code / app
 IaaS  → you get virtual machines, storage, network  (most control)
```

| Model | Full form | Provider gives | Examples |
| --- | --- | --- | --- |
| **IaaS** | Infrastructure as a Service | Virtual servers, storage, networks | **Amazon EC2**, Google Compute Engine, Azure Virtual Machines |
| **PaaS** | Platform as a Service | A platform to build and run apps (OS, runtime, database) | **Google App Engine**, Heroku, Azure App Service |
| **SaaS** | Software as a Service | Ready software in the browser | **Gmail**, Google Docs, Microsoft 365, Salesforce, Zoom |

- Other "as a Service" terms: **DaaS** (Desktop), **FaaS** (Function = **serverless**, e.g. AWS Lambda), **STaaS** (Storage), **DBaaS** (Database).
- **Google Drive, Dropbox and OneDrive** are cloud storage services used as SaaS.

## 3. Deployment models
| Model | Who uses it | Example |
| --- | --- | --- |
| **Public cloud** | Anyone; owned by a provider | AWS, Microsoft Azure, Google Cloud |
| **Private cloud** | **One organisation** only | A bank's own data centre |
| **Hybrid cloud** | Mix of public and private | Sensitive data private, website public |
| **Community cloud** | Several organisations with shared needs | Government departments; India's **MeghRaj (GI Cloud)** |
| Multi-cloud | Services from more than one public provider | |

## 4. Providers and Indian initiatives
| Provider | Cloud | Started |
| --- | --- | --- |
| Amazon | **Amazon Web Services (AWS)**: EC2 (servers), **S3 (storage)** | 2006 (largest) |
| Microsoft | **Azure** | 2010 |
| Google | Google Cloud Platform (GCP) | 2008 (App Engine) |
| Others | IBM Cloud, Oracle Cloud, Alibaba Cloud | |

- **MeghRaj** is the Government of India's cloud initiative (**GI Cloud**), run by MeitY and NIC.
- **DigiLocker** is a government cloud locker for documents such as marksheets and licences.

**OpenStack** is free, **open-source** software for building your own (private or public) **IaaS** cloud. Main parts:

| Component | Job |
| --- | --- |
| **Nova** | Compute: creates and runs virtual machines |
| **Swift** | Object storage |
| Cinder | Block storage (virtual disks) |
| Neutron | Networking |
| **Keystone** | Identity: users, logins and permissions |
| Glance | VM images |
| **Horizon** | Web dashboard |

## 5. Virtualisation and related ideas
- **Virtualisation** runs **many virtual machines (VMs)** on one physical computer. It is the base technology of the cloud.
- A **hypervisor** creates and runs VMs: **Type 1** (bare metal, on the hardware: VMware ESXi, Hyper-V) and **Type 2** (hosted, on an OS: VirtualBox, VMware Workstation).
- **Containers** (**Docker**) package an app with what it needs, lighter than a VM; **Kubernetes** manages many containers.
- **Serverless**: you upload functions; the provider runs them only when called.
- **Edge computing** processes data near where it is made (IoT devices); **fog computing** is a layer between the edge and the cloud.
- **SLA** (Service Level Agreement) promises uptime, for example 99.9%.
- **Scalability** = able to grow; **elasticity** = grows and shrinks **automatically** with demand.

## 6. Big data and Hadoop
**Big data** is data too large or fast for ordinary tools. Its **5 Vs**: **Volume** (size), **Velocity** (speed), **Variety** (types: text, video), **Veracity** (trustworthiness), **Value**.

**Apache Hadoop** is an **open-source framework** that **stores and processes very large data sets on clusters of many ordinary (commodity) computers**. It was created by **Doug Cutting** and Mike Cafarella and named after Cutting's son's **toy elephant**. It is written in **Java**.

| Hadoop part | Job |
| --- | --- |
| **HDFS** (Hadoop Distributed File System) | **Stores** data split into blocks across many machines, with copies |
| **MapReduce** | **Processes** data in parallel: Map splits the work, Reduce combines the results |
| **YARN**<small>Yet Another Resource Negotiator</small> | Manages resources and schedules jobs |
| Hive, Pig, HBase | SQL-like queries, scripting, a NoSQL database on Hadoop |

- **Apache Spark** is a faster engine that processes data **in memory**.
- **NoSQL** databases (MongoDB, Cassandra) store data that does not fit in tables.

## 7. Asked in past papers
- **Hadoop** is the open-source framework that stores and processes very large data sets on many ordinary computers, using **HDFS** for storage and **MapReduce** for processing.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **IaaS vs PaaS vs SaaS** | Virtual machines vs a platform for your code vs ready software |
| **EC2 vs S3** | Virtual servers vs storage |
| **Public vs private cloud** | Shared by anyone vs one organisation |
| **Hybrid vs community** | Public + private mix vs shared by similar organisations |
| **HDFS vs MapReduce** | Stores vs processes |
| **Hadoop vs Spark** | Disk-based batches vs in-memory, faster |
| **VM vs container** | Full OS each vs shares the host OS, lighter |
| **Type 1 vs Type 2 hypervisor** | On the hardware vs on an operating system |
| **Scalability vs elasticity** | Can grow vs grows and shrinks automatically |

> **Trap:** Gmail and Google Docs are **SaaS**, but **Google App Engine is PaaS** and **Google Compute Engine is IaaS**. Check the product, not the company.

## 9. Memory aids
- **"I build the house (IaaS: land and walls), P rents a furnished flat (PaaS), S checks into a hotel (SaaS)."**
- **"HDFS Holds, MapReduce Mixes."**
- **"Hadoop = toy elephant, Java, Doug Cutting."**
- **"5 Vs: Very Very Valuable Very Visible"**: Volume, Velocity, Variety, Veracity, Value.
- **"MeghRaj = cloud king"** (megh = cloud, raj = rule).

## 10. One-minute revision
1. Cloud: on-demand services over the internet, pay as you go.
2. Features: self-service, network access, pooling, elasticity, measured service.
3. IaaS (EC2), PaaS (App Engine), SaaS (Gmail, Microsoft 365).
4. Public, private, hybrid, community clouds.
5. AWS (2006), Azure, Google Cloud; S3 is storage.
6. MeghRaj is India's government cloud.
7. Virtualisation and hypervisors run many VMs on one machine.
8. Docker containers; Kubernetes manages them; serverless = FaaS.
9. Big data 5 Vs.
10. Hadoop: HDFS stores, MapReduce processes, YARN schedules.

## 11. Practice questions
**Q1 (Easy).** Gmail is an example of which service model?
- A) IaaS  B) PaaS  C) SaaS  D) DaaS
- **Answer: C.**

**Q2 (Easy).** A cloud used by only one organisation is a:
- A) Public cloud  B) Private cloud  C) Community cloud  D) Hybrid cloud
- **Answer: B.**

**Q3 (Easy).** "Pay only for what you use" describes which cloud feature?
- A) Resource pooling  B) Measured service  C) Broad network access  D) Virtualisation
- **Answer: B.**

**Q4 (Medium).** Amazon EC2 provides virtual servers. Which model is it?
- A) SaaS  B) PaaS  C) IaaS  D) FaaS
- **Answer: C.**

**Q5 (Medium).** Which open-source framework stores and processes very large data sets on many ordinary computers?
- A) Oracle  B) Hadoop  C) Excel  D) Photoshop
- **Answer: B.**

**Q6 (Medium).** In Hadoop, which part stores the data?
- A) MapReduce  B) YARN  C) HDFS  D) Hive
- **Answer: C.**

**Q7 (Medium).** Which software creates and runs virtual machines?
- A) Compiler  B) Hypervisor  C) Firewall  D) Browser
- **Answer: B.**

**Q8 (Medium).** What is the Government of India's cloud initiative called?
- A) DigiLocker  B) MeghRaj  C) BharatNet  D) UMANG
- **Answer: B.** DigiLocker is a document locker that runs on the cloud.

**Q9 (Hard).** Google App Engine, where developers deploy their own code, is an example of:
- A) IaaS  B) PaaS  C) SaaS  D) STaaS
- **Answer: B.**

**Q10 (Hard).** Which of the 5 Vs of big data refers to the speed at which data arrives?
- A) Volume  B) Variety  C) Velocity  D) Veracity
- **Answer: C.**

## Sources
- NIST SP 800-145, The NIST Definition of Cloud Computing: https://csrc.nist.gov/publications/detail/sp/800-145/final
- Apache Hadoop: https://hadoop.apache.org/
- MeghRaj (GI Cloud), MeitY: https://www.meity.gov.in/content/gi-cloud-meghraj
- Facts asked in the MPESB COPA papers of 2022 and 2024.
