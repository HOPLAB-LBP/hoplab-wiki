# fMRIPrep on the HPC

<div class="timeline" markdown>

1. [Set up your environment](fmri-setup-env.md)
2. [BIDS conversion](fmri-bids-conversion.md)
3. **Pre-processing and quality assessment** *3b. fMRIPrep on the HPC*
4. [GLM in SPM](fmri-glm.md)
5. [Regions of interest](fmri-rois.md)
6. [Multivariate analysis](fmri-mvpa-python.md)

</div>

!!! abstract "On this page"
    - **You need:** a VSC account with credits, a BIDS dataset and a FreeSurfer licence file (see [1. Prerequisites](#1-prerequisites)).
    - **You get:** the fMRIPrep derivatives of your participants, computed on the cluster and downloaded to your computer.
    - **Skip this page** if you run fMRIPrep on your own computer: see [Pre-processing and quality assessment](fmri-prepocessing-qa.md).

This guide describes how to connect to the KU Leuven/VSC HPC cluster, manage your data, and run [`fMRIPrep`](fmri-prepocessing-qa.md).

---

VSC offers a [full documentation](https://docs.vscentrum.be/) of all the services, but in case of question of problems, you
may contact the [local support team at KU Leuven](https://docs.vscentrum.be/contact_vsc.html).

!!! tip "General coding setup"
    For general guidance on setting up [Python/Conda environments](../../coding/environment-setup.md#setting-up-a-conda-environment) and [Git](../../coding/version-control.md), see [Coding practices](../../coding/index.md).

## 1. Prerequisites

1. You have a valid VSC account (e.g., `vsc12345`). Request one on the [VSC account page](https://account.vscentrum.be/) ([how to](https://docs.vscentrum.be/accounts/vsc_account.html)).
2. For Windows users, install MobaXterm (SSH client) and FileZilla or WinSCP for file transfer;
   for Mac/Linux users, it is sufficient to use the terminal (has built-in SSH) and FileZilla for file transfer.
3. You have logged into the [HPC firewall](https://firewall.vscentrum.be/auth/login) before attempting SSH.
4. You have requested introductory credits (2 million credits for 6 months) via [this form](https://admin.kuleuven.be/icts/onderzoek/hpc/request-introduction-credits).

---

## 2. Connecting to the Cluster

Once your account is active, you may follow [these steps](https://docs.vscentrum.be/accounts/mfa_login.html) to login through Multi-Factor Authentication (MFA) depending on your choice of OS. The two main options are:

=== "KU Leuven OnDemand"

    A browser-based graphical interface. Follow the instructions in *Login to Open OnDemand*. Once logged in, you will see a dashboard with options to launch interactive sessions, submit jobs, and manage files. Navigate to the terminal interface by clicking the *Login Server Shell Access* button.

=== "SSH"

    A terminal-based interface. Here, you connect to the cluster by directly opening the terminal interface on your local machine, using the Terminal, Powershell or whichever shell program. Get an SSH certificate as described under *Obtaining an SSH certificate*, then connect:

    ```bash
    ssh vsc12345@login.hpc.kuleuven.be
    ```

After a successful login, you will see something like:

![VSC Login](../../../assets/fmri-hpc-login.png)

Look at the last line:

```bash
✔ [Apr/15 15:13] vsc12345@tier2-p-login-1 ~ $ 
```

which suggests we are connected to the login node `tier2-p-login-1` as `vsc12345` (your VSC username). From now on, what we type in the terminal will be executed on the login node. Note that the login nodes are only meant to move your data around, submit and monitor your jobs, and write/edit your scripts. For all other purposes (actual computation, pre-/post-processing and software installation), you have to start an
[interactive or batch job using Slurm](https://docs.vscentrum.be/compute/jobs/running_jobs.html).

!!! warning "Login Node"
    When you connect via SSH, you land on a *login node*. Do *not* run compute-intensive tasks here, because login nodes are shared among tens of users. Submit jobs to the *compute* (*CPU* or *GPU*) nodes via Slurm.

To exit the ssh session and go back to your local terminal, type `exit`.

---

## 3. Data Management on the HPC

### 3.1. Structuring your data

Your VSC account comes equipped with several folders, each with different characteristics. When logging in, you automatically land in your home directory, which is located at `/user/leuven/123/vsc12345`. This path is stored in the variable `VSC_HOME`, which you check by typing `echo $VSC_HOME` in the terminal. Likewise, other important directories are stored in variables names. To navigate quickly to any of these directories, you can use the `cd` command followed by the variable name, e.g., `cd $VSC_DATA` to move to your data directory.

!!! tip "Change directory after login"
    After a login, you land on your home directory `$VSC_HOME` which has only 3GB quota (by design).
    This small volume is easy to fill up by mistake; hence, it is recommended to always change the working directory after login
    to your `$VSC_DATA` (75 GB) or to your `$VSC_SCRATCH` (500 GB) upon login, e.g.:

    ```bash
    cd $VSC_DATA
    ```

    This ensures you work in a directory with persistent storage (your files are not deleted) and sufficient disk space.
    Beware that any files in your scratch folder which is not accessed for 30 days will be automatically deleted, and scratch
    folder (as the name proposes) has no backup.

**Folder Structure:**

- `VSC_HOME`: Small quota, do *not* use it at all.
- `VSC_DATA`: Persistent but slow, larger capacity. Store big data, installed packages (e.g., Miniforge), and your project files.
  All files and folders in your data directory are snapshotted, so you can recover them if you delete them by mistake.
  For that purpose, look inside the `.snapshot` directory inside any folder in your data directory for available snapshot timestamps.
- `VSC_SCRATCH`: Temporary storage but fast I/O. Files here will be deleted if not accessed after 30 days. Do not store your project data here!
- `VSC_SCRATCH_NODE`: Temporary storage available on the compute node which can be only used when your job is running on a compute node.

A typical approach is to keep a dedicated subdirectory in `VSC_DATA` for each project. For example:

<div class="file-tree" markdown>

- `VSC_DATA` Persistent storage
    - `fmri` Place to store fMRI data
        - `myproject` Project-specific folder
            - `BIDS` BIDS dataset
                - `derivatives` Derivatives
                - `sub-01` Subject data
                    - `anat`
                    - `func`
            - `license.txt` FreeSurfer license file
            - `sourcedata` Raw data
        - `fmriprep-25.0.0.sif` Apptainer container

</div>

The commands on this page follow this layout: replace `myproject` with the name of your project folder.

### 3.2. Managing storage usage

Operations like fMRIPrep can generate large amounts of data, so it is important to manage your data effectively. You can find some general advice on the [VSC documentation](https://docs.vscentrum.be/data/managing_storage_usage.html).

If your HPC storage is full, you might encounter this type of error when sending data to the compute node:

```bash
rsync: writefd_unbuffered failed to write 32768 bytes [sender]: Broken pipe (...)
rsync: connection unexpectedly closed (... bytes received so far) [sender]
rsync error: error in rsync protocol data stream (code 12) at ...
```

When encountering this or other similar errors, you should check your storage usage. Use the following command:

```bash
myquota
```

To see, directory by directory, how much space you are using. This command will also show you which directories might be exceeding their quota. You can also check the size of a specific directory, for example, your data directory:

```bash
du -h $VSC_DATA
```

Where `-h` means "human-readable" (e.g., in GB or MB, add `-s` - "summary" for the total size).

If you find your storage full, it is a good idea to **clean up** the files you won't need any more, as well as the data you've already downloaded locally. In general, it is best not to consider the HPC as a long-term storage solution.

---

## 4. Transferring Data to the HPC

Once connected to the cluster, you’ll need to transfer your BIDS dataset, FreeSurfer license, and other relevant files to your project folder in `VSC_DATA` on the HPC system. Run the transfer from your own computer, not from the cluster session.

=== "Windows (WinSCP)"

    1. [**Login**](https://firewall.vscentrum.be/auth/login) through the firewall.

    2. **Open WinSCP:**
        - Host Name: `login.hpc.kuleuven.be`
        - User Name: `vsc12345`
        - Load your private key if needed.

    3. **Transfer Files:**
        - Navigate to `/data/leuven/123/vsc12345/fmri/myproject/` on the remote side.
        - Drag and drop or copy/paste files from your local machine.
        - To avoid overwriting existing files, make sure to only add new content, or configure WinSCP to skip duplicates.

=== "Linux / macOS"

    1. [**Login**](https://firewall.vscentrum.be/auth/login) through the firewall.

    2a. Basic `scp` (secure copy):
    ```bash
    scp -r /local/path/BIDS \
    vsc12345@login.hpc.kuleuven.be:/data/leuven/123/vsc12345/fmri/myproject/BIDS
    ```

    - `-r` copies directories recursively.


    2b. Merging folders with `rsync` (recommended):

    Use `rsync` to avoid overwriting existing files:

    ```bash
    rsync -av --ignore-existing /local/path/BIDS \
    vsc12345@login.hpc.kuleuven.be:/data/leuven/123/vsc12345/fmri/myproject/
    ```

    - `-a` preserves file attributes.
    - `-v` enables verbose output.
    - `--ignore-existing` skips files already present on the remote server.

Make sure you replace `/local/path/BIDS` with your local BIDS folder, and `vsc12345` and `123` with your actual VSC username and the first 3 digits of your ID.

---

## 5. Building an `fMRIPrep` Apptainer Container

Build the container in a job, not on the login node. Start an interactive session (jobs on the `interactive` partition do not consume credits):

```bash
srun --account=intro_vsc12345 --clusters=wice --partition=interactive --ntasks=1 --time=01:00:00 --pty bash -l
```

!!! warning
    Ensure you have enough quota and that you are not attempting this in `VSC_HOME`!

1. **Move to the `fmri` folder in `VSC_DATA`:**

    ```
    cd $VSC_DATA/fmri
    ```

2. **Build the Container:**

    ```
    apptainer build fmriprep-25.0.0.sif docker://nipreps/fmriprep:25.0.0
    ```

This fetches the Docker image and converts it to an Apptainer `.sif` image. Apptainer was formerly called Singularity, and the [VSC documentation](https://docs.vscentrum.be/compute/software/installing_software/containers.html) uses the `apptainer` command.

---

## 6. Submitting and Running an `fMRIPrep` Job with Slurm

### 6.1. Creating a Slurm Jobscript

To submit our job to the compute node, we will need to create a Slurm script. This script will define the job resources, dependencies, and all the steps needed to complete the workflow. Then, submit the jobscript to the cluster using the `sbatch` command. Your batch job will run remotely on a compute node, and `fmriprep` will be executed from within a container.

To create such file, type in your ssh session:

```bash
cd $VSC_DATA/fmri/myproject
nano run_fmriprep_job.slurm
```

This will open a text editor. Use the following template as a guideline, but change relevant fields (such as job name, account name etc) accordingly:

```bash
#!/bin/bash -l
#SBATCH --account=intro_vsc12345
#SBATCH --clusters=wice
#SBATCH --partition=batch
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=16
#SBATCH --mem=20G
#SBATCH --time=08:00:00
#SBATCH --job-name=fmriprep_sub-42
#SBATCH --output=slurm-%j.out
#SBATCH --error=slurm-%j.err
#SBATCH --mail-type=END,FAIL
#SBATCH --mail-user=your.email@kuleuven.be

# Move to the project folder
cd $VSC_DATA/fmri/myproject

# Make the work folder that is bound to /scratch below
mkdir -p $VSC_SCRATCH/fmriprep_tmp

# Run fMRIPrep with Apptainer
apptainer run --cleanenv \
  -B $VSC_DATA/fmri/myproject/BIDS:/data:ro \
  -B $VSC_DATA/fmri/myproject/BIDS/derivatives:/out \
  -B $VSC_SCRATCH/fmriprep_tmp:/scratch \
  -B $VSC_DATA/fmri/myproject/license.txt:/opt/freesurfer/license.txt \
  $VSC_DATA/fmri/fmriprep-25.0.0.sif \
  /data /out/fmriprep participant \
  --participant-label 42 \
  --skip-bids-validation \
  --output-spaces MNI152NLin2009cAsym:res-2 anat fsnative \
  --work-dir /scratch \
  --nthreads 16 --omp-nthreads 16 \
  --mem-mb 20000 \
  --clean-workdir
```

Notes on two of the options:

- `--skip-bids-validation` makes fMRIPrep assume the dataset is BIDS compliant and skip the validation, so [validate it](fmri-bids-conversion.md#10-validating-your-bids-structure) before you transfer it.
- `--clean-workdir` clears the work folder. The fMRIPrep documentation does not recommend it when several fMRIPrep processes run at the same time: give each job its own work folder if you run several subjects at once.

Then press `CTRL+X` to exit and `Y` to save. Check whether your file was saved correctly:

```bash
ls $VSC_DATA/fmri/myproject
```

which should return:

```
BIDS  license.txt  run_fmriprep_job.slurm  sourcedata
```

### 6.2 Submitting the Job

<div class="steps-list" markdown>

1. Navigate to the same directory as your script (or specify the full path):

    ```bash
    cd $VSC_DATA/fmri/myproject
    ```

2. Submit:

    ```bash
    sbatch run_fmriprep_job.slurm
    ```

    A message appears:

    ```bash
    Submitted batch job 58070026
    ```

    *where `58070026` is your job ID* (but it will be different in your case).

3. Check the status of your job:

    Through the **terminal**, you can check the status of your job by running:

    ```bash
    squeue -j 58070026
    ```

    Which returns:

    ```bash
    JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)
    58070026 batch     fmriprep vsc12345  R       0:00      1 (Priority)
    ```

    Through the KU Leuven **OnDemand** interface, you can also check the status of your job by clicking on the *Active jobs* tab in the dashboard.

</div>

Congrats! Your job is now being executed on the cluster.

!!! tip "Runtime"
    Your runtime depends critically on various factors, such as the choice of hardware, the number of threads used, the amount of memory used, and your I/O pattern. You may choose one of the `batch_*` partitions of the wICE cluster to find the most performant hardware for your workflow. Detailed information about available hardware can be found on [Ku Leuven Tier-2 specifications](https://docs.vscentrum.be/leuven/tier2_hardware.html).

    From a first test on the call above (which includes the FreeSurfer workflow) on a subjects with one anatomical image and two functional scans:
    
    - **32 cores** and **50GB of RAM** end up in a runtime of `03:41:05` 
    - **16 cores** and **20GB of RAM** end up in a runtime of `03:59:27` on the same subjects

### 6.3 SLURM Basics you will need

- `sbatch`: Submits a jobscript to the cluster.
- `srun`: Start an interactive session on a compute node.
- `squeue -M wice`: Shows your jobs on the wICE cluster.
- `scancel -M <cluster> <jobID>`: Cancels a job with the `<jobID>` running on `<cluster>`.
- `sstat`: Real-time CPU/memory info on running jobs.
- `sacct`: Shows CPU time, wall time, memory usage, and exit codes for *finished* jobs.

---

## 7. Monitoring Your Job

### 7.1 Job Queue

Check the status of your running or pending jobs (the example outputs on this page are from 2025, when jobs ran on the Genius cluster, which was retired in 2026; yours will name `wice`):

```bash
squeue -M wice -u $USER
```

which returns:

```bash
$ squeue -M genius,wice -u $USER
CLUSTER: genius
             JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)
          58070026     batch fmriprep vsc12345  R    2:25:57      1 r27i27n19

CLUSTER: wice
             JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)
```

- `R` means running, `PD` means pending.  
- `NODELIST` shows the node(s) assigned. If it shows `(Priority)`, you`re still waiting.

### 7.2 Checking Logs

When you submit a Slurm job, two log files are automatically generated in the directory where you ran `sbatch`:

- `slurm-<jobid>.out`: captures **standard output (stdout)** — the regular printed output from your script.
- `slurm-<jobid>.err`: captures **standard error (stderr)** — any warnings or errors encountered during the job.

#### Check available files

To see the files in your current directory:

```bash
ls
```

You should see something like:

```
BIDS  license.txt  run_fmriprep_job.slurm  slurm-58070026.err  slurm-58070026.out  sourcedata
```

#### Open and Read the Logs

To open the full output log (static view):

```bash
nano slurm-58070026.out
```

To close `nano`, press `Ctrl+X` → then `N` if prompted to save changes.

To view just the last few lines of the file:

```bash
tail -n 30 slurm-58070026.out
```

This prints the last 30 lines of the file — useful to check progress without opening the full log.

To **continuously monitor** the last lines in real time (refreshes every 1 second):

```bash
watch -n 1 tail -n 30 slurm-58070026.out
```

This will auto-refresh every second and is very helpful to track live progress.

To exit the `watch` session press `Ctrl+C`.

---

## 8. Cancelling a Job

To stop a running or pending job, give its job ID. On the login nodes the cluster defaults to wICE; add `-M <cluster>` for another one:

```bash
scancel -M wice 58070026
```

Or:

!!! warning
    This cancels **all** your jobs, running and pending.

```bash
scancel --user=$USER
```

---

## 9. After the Job Completes

Once your job finishes, you will receive an email from the SLURM scheduler. This email tells you whether the job **completed**, **failed**, or was **cancelled**.

### 9.1 Example Email Messages

- ✅ **Successful run:**
  ```
  Slurm Job_id=58070026 Name=fmriprep_sub-42 Ended, Run time 03:41:05, COMPLETED, ExitCode 0
  ```

- ❌ **Cancelled manually or by the system:**
  ```
  Slurm Job_id=58069757 Name=fmriprep_sub-42 Ended, Run time 00:00:00, CANCELLED, ExitCode 0
  ```

- ⚠️ **Job failed with error:**
  ```
  Slurm Job_id=58069624 Name=fmriprep_sub-42 Failed, Run time 00:00:20, FAILED, ExitCode 255
  ```

!!! tip
    If you submit too many jobs, it is best not to enable email notifications.

---

### 9.2 Inspecting Failed Jobs

If your job failed, the first thing to do is inspect the `.out` and `.err` files written by SLURM. These contain the full log and error output from `fMRIPrep`.

<div class="steps-list" markdown>

1. Go to the correct folder (usually your project folder):

    ```bash
    cd $VSC_DATA/fmri/myproject
    ```

2. Open the output file:

    ```bash
    nano slurm-58070026.out
    ```

    - Use the arrow keys to scroll.
    - The error is usually toward the **end** of the file.
    - Press `Ctrl+X` to exit `nano`.

3. Also open the error file:

    ```bash
    nano slurm-58070026.err
    ```

    - This might contain Python tracebacks or messages from Apptainer.

</div>

Make sure to check **both files**, as the error could appear in either.

---

### 9.3 Verifying Successful Runs

If the job completed successfully, it's time to check the output files.

In our SLURM script, the `--output` directory is bound to:

```
-B $VSC_DATA/fmri/myproject/BIDS/derivatives:/out
```

So the results will be saved under:

```
$VSC_DATA/fmri/myproject/BIDS/derivatives/fmriprep
```

To inspect the results:

```bash
cd $VSC_DATA/fmri/myproject/BIDS/derivatives/fmriprep
ls
```

You should see something like this:

```
dataset_description.json  logs  sourcedata  sub-42  sub-42.html
```

Use the `tree` command to get a visual overview of the folder structure:

```bash
tree -L 2 .
```

??? example "Expected output"

    ``` { .text .nowrap }
    fmriprep/
    ├── dataset_description.json
    ├── logs/
    │   ├── CITATION.bib
    │   ├── CITATION.html
    │   ├── CITATION.md
    │   └── CITATION.tex
    ├── sourcedata/
    │   └── freesurfer/
    │       ├── fsaverage/
    │       └── sub-42/         # FreeSurfer recon-all output
    ├── sub-42/
    │   ├── anat/
    │   │   ├── sub-42_desc-preproc_T1w.nii.gz
    │   │   ├── sub-42_dseg.nii.gz
    │   │   ├── sub-42_space-MNI152NLin2009cAsym_res-2_desc-preproc_T1w.nii.gz
    │   │   └── ...
    │   ├── func/
    │   │   ├── sub-42_task-*_desc-preproc_bold.nii.gz
    │   │   ├── sub-42_task-*_desc-confounds_timeseries.tsv
    │   │   ├── sub-42_task-*_space-MNI152NLin2009cAsym_res-2_desc-brain_mask.nii.gz
    │   │   └── ...
    │   ├── figures/
    │   │   ├── sub-42_desc-summary_T1w.html
    │   │   ├── sub-42_task-*_desc-summary_bold.html
    │   │   └── ...
    │   └── log/
    │       └── <timestamped-folder>/
    │           └── fmriprep.toml
    ├── sub-42.html              # Subject-level report

    ```

This confirms that `fMRIPrep` completed for subject 42 and produced its derivatives, QC figures, and logs.

---

### 9.4 Downloading the Results (Derivatives) to Your Local Machine

After fMRIPrep completes successfully, you might want to retrieve the `derivatives/fmriprep` folder from the HPC back to your local computer for further analysis. The steps differ slightly depending on your operating system.

=== "Windows (WinSCP)"

      1. **Log in via the Firewall**  
        Go to [https://firewall.vscentrum.be/auth/login](https://firewall.vscentrum.be/auth/login) and enter your VSC credentials.

      2. **Open WinSCP:**

         - Host Name: `login.hpc.kuleuven.be`
         - User Name: `vsc12345`
         - (Optional) Load your private key if needed.

      3. **Navigate & Download:**

         - In WinSCP, navigate on the remote side to:
          ```bash
          /data/leuven/123/vsc12345/fmri/myproject/BIDS/derivatives/fmriprep
          ```
          (Replace `vsc12345` with your actual VSC username.)
         - On your local machine side, open (or create) a destination folder where you want to save the files.
         - **Drag and drop** the `fmriprep` folder (or individual files) from the remote window to your local folder.
         - Alternatively, right-click and select **Download** or **Download To...**.

      This will copy the `fmriprep` output directory (and its subfolders) to your local Windows computer.

=== "macOS / Linux"

      1. **Confirm Firewall Access**  
         Visit [https://firewall.vscentrum.be/auth/login](https://firewall.vscentrum.be/auth/login) if your connection is blocked by the HPC firewall.

      2. **Use `scp` or `rsync`:**

         - **Basic `scp` example**:
           ```bash
           scp -r vsc12345@login.hpc.kuleuven.be:/data/leuven/123/vsc12345/fmri/myproject/BIDS/derivatives/fmriprep /local/path/
           ```
           - The `-r` flag copies directories recursively.
           - Replace `vsc12345` and `123` with your own account details.
           - `/local/path/` is the folder on your Mac/Linux machine where you want the data.

         - **`rsync` (recommended for large data)**:
           ```bash
           rsync -av --progress \
             vsc12345@login.hpc.kuleuven.be:/data/leuven/123/vsc12345/fmri/myproject/BIDS/derivatives/fmriprep \
             /local/path/
           ```
           - `-a` preserves file attributes.
           - `-v` is verbose output.
           - `--progress` shows real-time progress info (optional).

         - Or, if you only want to **quickly download reports** and related files (for quick results check):
           ```bash
           rsync -av --progress \
           --include='*/' \
           --include='*.html' \
           --include='*.svg' \
           --include='*.png' \
           --exclude='*' \
           vsc12345@login.hpc.kuleuven.be:/data/leuven/123/vsc12345/fmri/myproject/BIDS/derivatives/fmriprep/ \
           /local/path/fmriprep_reports/
           ```

      This will download the entire `fmriprep` output folder to your Mac or Linux machine for further analysis.

Next, check the reports as described in [fMRIPrep HTML Report](fmri-prepocessing-qa.md#fmriprep-html-report), then continue with [GLM in SPM - GUI](fmri-glm.md).

---

## 10. Advanced: Monitoring Resource Usage

Sometimes you want to inspect your job in real-time to check whether it is using the resources (CPU, memory) you requested.

### 10.1 Identify the Compute Node

First, determine which compute node your job is running on by checking the job queue:

```bash
squeue -M wice -u $USER
```

Example output:

``` { .text .nowrap }
CLUSTER: genius
             JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)
          58070026     batch fmriprep vsc12345  R      40:46      1 r27i27n19
```

Look at the **NODELIST** column — in this case, your job is running on node ``r27i27n19``.

If NODELIST shows `(Priority)` with state `PD` (for pending), it means your job is still waiting in the queue and hasn`t started yet.

### 10.2: SSH into the Compute Node

To access the compute node where your job is running:

```bash
ssh r27i27n19
```

You should see a message like:

```
Joining job 58070026
```

Also, the prompt will change from the login node (e.g., ``tier2-p-login-2``) to the compute node (e.g., ``r27i27n19``), indicating you are now inside the job environment on the actual node.

### 10.3: Run `htop` to Monitor Resource Usage

Once inside the compute node, run:

```bash
htop -u $USER
```

This opens a live system monitor like this one:

![fmri-htop](../../../assets/fmri-hpc-htop.png)

Which shows:

- All processes currently running under your username
- CPU usage per core
- Memory usage
- Process names and resource consumption

You should see multiple processes associated with `fmriprep`. Ideally, if you requested 32 cores, you should see all 32 cores utilized — especially during parallelizable tasks. However, some parts of `fmriprep` can only run serially. During these phases, only 1–2 cores may be active, which is normal.

To exit `htop`, press **F10** or **q**

---

## 11. Checking Credit Usage

Each VSC account is allocated a fixed number of compute **credits**, which are consumed depending on the number of CPUs, memory, and time your jobs require. If your jobs are not running or are failing, it's useful to check how many credits you have **left**, and how many you’ve already **used**.

### 11.1 Check your current credit balance

You can check the total number of credits **deposited**, **used**, and **refunded** using:

```bash
sam-balance
```

You’ll see an output like this:

``` { .text .nowrap }
✘ [Jul/10 12:06] vsc12345@tier2-p-login-2 /data/leuven/123/vsc12345 $  sam-balance
ID       Name                   Balance         Reserved        Available      
======== ====================== =============== =============== ===============
99270    intro_vsc12345         1937378         0               1937378
```

or, alternatively:

```
sam-statement --account=intro_vsc12345
```

(where `--account` is your credits account name, and *not* your username) which returns:

??? example "Output"
    ``` { .text .nowrap }
    ###############################################################################
    #
    # Includes Account=intro_vsc12345
    # Generated on Thu Jul 10 11:39:45 2025.
    # Reporting fund activity from 2022-01-01 to NOW
    #
    ###############################################################################

    ============================================================ ==================
    Credits deposited in the given period:                                  2000000
    Credits refunded in the given period (all clusters):                          0
    Credits consumed in the given period (all clusters):                     405153
    ============================================================ ==================

    JobID      Cluster  Account                User     Partition   Credits
    ========== ======== ====================== ======== =========== ===============
    58233013   genius   intro_vsc12345         vsc12345 batch       11
    58233014   genius   intro_vsc12345         vsc12345 batch       9
    58233068   genius   intro_vsc12345         vsc12345 batch       35545
    58233069   genius   intro_vsc12345         vsc12345 batch       17439
    58233295   genius   intro_vsc12345         vsc12345 batch       14745
    58234300   genius   intro_vsc12345         vsc12345 batch       82
    58234301   genius   intro_vsc12345         vsc12345 batch       21461
    ```

### 11.2 Check how many credits each job used

To see how many credits were used **per job**, use either the `sam-statement` command from the section above, or:

```bash
sam-list-usagerecords --start=2025-01-01 --end=2025-07-01
```

You can adjust the `--start` and `--end` dates to fit the period you want to investigate.

This returns a table like:

``` { .text .nowrap }
JobID      Cluster  Account         State      User      Credits     Start              End
========== ======== ==============  ========== ========= ==========  ================== ===================
58270696   genius   intro_vsc12345  COMPLETED  vsc12345   23348       2025-07-08T12:45   2025-07-08T17:15
```

This helps you estimate how much a typical run (e.g. an `fMRIPrep` job) costs. In our experience, a **successful fMRIPrep** run with 16 cores and 20 GB RAM costs ~20,000–25,000 credits.

---

## 12. References and Links

- [VSC Documentation](https://docs.vscentrum.be/)
- [KU Leuven HPC Info](https://icts.kuleuven.be/sc/onderzoeksgegevens/hpc)
- [Firewall Access](https://firewall.vscentrum.be/auth/login)
- [SSH Access via MobaXterm](https://docs.vscentrum.be/compute/terminal/mobaxterm_access.html)
- [Apptainer Docs](https://apptainer.org/docs/user/latest/)  
- [fMRIPrep Docs](https://fmriprep.org/en/stable/)  

**Happy Computing!**
