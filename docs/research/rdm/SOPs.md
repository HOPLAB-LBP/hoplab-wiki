# Study workflow

This workflow (or technically speaking, Standard Operating Procedure) is the product of a consultation process with the Book A Data Manager team in 2025-2026. It serves as a guideline for collecting, organizing, and analysing research data across the modalities used in our studies.

As we are all collecting and processing [personal data](https://www.kuleuven.be/rdm/en/guidance/legal-ethical/personal_data) that is classified as confidential or strictly confidential according to the [KU Leuven data classification chart](https://www.kuleuven.be/rdm/en/guidance/storage/data_classification), this requires specific care and precautions in accordance with the [GDPR](https://admin.kuleuven.be/privacy/en/studpers/gdpr-code-of-conduct).

<div class="do-list" markdown>
<p class="do-list__heading">Do</p>

- All research data should be [pseudonymized](https://admin.kuleuven.be/privacy/en/studpers/pae/pseudonymisation) ASAP, with the key stored separately from the dataset.  
  Note that in our (neuroimaging) studies, full anonymization is almost impossible since reidentification cannot be fully eliminated (see [this page](https://www.kuleuven.be/rdm/en/guidance/legal-ethical/anonymise-pseudonymise) if you are unsure about the difference).

- Sensitive data should be removed from unencrypted devices immediately (e.g., after transfer from the acquisition PC).

- Files containing confidential information should always be [encrypted](https://admin.kuleuven.be/icts/english/research/datamgmtpract/ape/encryption) and restricted to authorised project members.

</div>

Below, we provide more specific guidelines on how to manage your data per phase of the research lifecycle.

<div class="timeline" markdown>

1. [Data collection](#data-collection)
2. [Data organisation](#data-organisation)
3. [Data preprocessing & analysis](#data-preprocessing-analysis)
4. [Data sharing](#data-sharing-when-publishing) *when publishing*

</div>

## Data collection

### 1. Ethical approval

Check whether the correct **ethical approval** is in place (see [this page](../ethics/index.md) for further information on the ethical procedure).

!!! warning "Important"
    Make sure you are using the latest and correct (approved) recruitment materials, information letters, demographics questionnaires and informed consent forms (ICFs). Contact [Klara](https://www.kuleuven.be/wieiswie/nl/person/00116743) in case you are not sure which version you should use.

### 2. Create project folder (SharePoint)

When you start a new study, create a **study-specific folder** on your personal SharePoint:

- Give it a sensible name, e.g. `2026-StudyAcronym-YourInitials`
- Required subfolders:
    - `confidential/`
    - `sourcedata/`
    - `BIDS/`
- Encrypt the `confidential/` folder ([how to encrypt](https://admin.kuleuven.be/icts/english/research/datamgmtpract/ape/encryption))
- Add a `README` in the root (see guidelines [here](#non-research-project-files))

!!! Tip
    Encryption keys can be stored in [Passwordstate](https://admin.kuleuven.be/icts/services/passwordstate), with the keys shared with the appropriate persons within the group.

### 3. Set up your experiment

Follow the relevant instructions:

- Behavioural: [online or in-person setup](../behaviour/experimental-setup/index.md)  
- fMRI: [task template](https://github.com/HOPLAB-LBP/fMRI-task-template)  
- EEG: [task preparation instructions](../eeg/eeg-task.md)

### 4. Data acquisition

If applicable, **get acquainted with specific testing procedures** ([EEG](../eeg/eeg-acquisition.md)/[fMRI](../fmri/fmri-procedure.md)) and start collecting your data.

For behavioural experiments, this can either be using one of the specified online platforms (Pavlovia, Meadows, Prolific, Microsoft Forms), directly from your PC or using paper questionnaires.

### 5. Store raw data

**Save the experimental output** to the `sourcedata/` folder in your Sharepoint following the folder structure specified in [Organise your project folder](../fmri/analysis/fmri-general.md#how-to-store-raw-data) (the example there is an fMRI study).

=== "Paper questionnaires"

    For **paper questionnaires**: Digitize the (pseudonymized) data using either an OCR solution or manual transcription into spreadsheet software. Save the data in an open format. Note that in BIDS, `.tsv` is the preferred format for spreadsheets. Excel does not allow saving in `.tsv`; instead, you can export as `.txt` and change the file extension manually. You can also use this workaround to convert `.csv` files to `.tsv` files.

=== "Online platform"

    For data collected through an **online platform**: Export the data from the platform and save it in an open format (Pavlovia supports `.csv` and `.json`; Meadows supports `.csv`, `.json`, `.mat` and `.log`; Prolific supports `.csv`; Microsoft Forms only supports `.xlsx`). Make sure that the participant ID you use to store the research data is unique and thus different from the participant's SONA or Prolific ID. You can store the link between both in the `confidential` folder on your Sharepoint.

=== "EEG"

    In [**EEG experiments**](../eeg/eeg-acquisition.md#after-the-experiment), raw EEG data are saved in the `.bdf` format (on the Windows PC) and associated behavioural data in `.csv` and `.log` formats (on the Linux PC). Move the data from both PCs using an SSD to your personal Sharepoint site. Ensure the output files are pseudonymized as far as possible without impacting research results before proceeding (e.g. through the [BESA Anonymizer](https://wiki.besa.de/index.php?title=BESA_Anonymizer) and using BIDS compliant subject IDs).

=== "fMRI"

    In **fMRI experiments**, raw MRI data from MR11 are sent automatically to the radiology research server XNAT, under the pseudonymised subject and session IDs you enter at the console. The lab convention is `sub-01` for the subject and `sub-01_ses-01` for the session, typed in the study comment as `Subject:sub-01 Session:sub-01_ses-01` (see [Register the participant at the console](../fmri/fmri-procedure.md#register-the-participant-at-the-console)). Download the DICOMs from XNAT to an encrypted SSD (more information [here](../fmri/fmri-procedure.md#getting-your-data-xnat)); for the 7T, see [here](../fmri/fmri-7t.md#getting-your-data). Transfer the data from the SSD to your personal Sharepoint site.

!!! info "Encrypting your hard drive"
    If you also work with a hard drive containing confidential or raw data, it is important that you always encrypt it.
    The steps are on [Computer set-up](../../get-started/computer-setup.md#encrypting-external-hard-drives).

### 6. Store signed consent forms

Store **physically signed ICFs** properly in the designated secure location (i.e., a locked cupboard in your office). They must be stored for a retention period of at least 10 years (SMEC) or 25 years (EC).

At the end of your study, you can bring them to the lab's physical data archive (ask [Klara](https://www.kuleuven.be/wieiswie/nl/person/00116743) in case you don't know where that is).

### 7. Store confidential data securely

**Confidential personal data** that is requested in the context of participant payment, communication of study results or at-home testing (name, phone number, email address, home address and/or bank account details) should be stored in the `confidential/` folder on your Sharepoint.

!!! warning "Important"
    These are not part of the research data and need to be stored separately and encrypted to avoid reidentification of the participants ([how to encrypt](https://admin.kuleuven.be/icts/english/research/datamgmtpract/ape/encryption)).

    These data should be deleted once they are no longer relevant (e.g., when the study is closed), unless participants explicitly agreed to store them longer for a specific purpose (discuss this with your PI before deleting them).

## Data organisation

### 1. Convert to BIDS

Reorganise all the raw data files in your `BIDS/` folder according to the **BIDS standard**, independent of their modality (BIDS guidelines for [behavioural data](https://bids-specification.readthedocs.io/en/stable/modality-specific-files/behavioral-experiments.html); [EEG data](https://bids-specification.readthedocs.io/en/stable/modality-specific-files/electroencephalography.html); [fMRI data](https://bids-specification.readthedocs.io/en/stable/modality-specific-files/magnetic-resonance-imaging-data.html)).

- Personal demographic information you collect (age, education level, handedness, etc.) is considered research data if you use them in your analysis, so they need to be stored pseudonymously as well. In BIDS, these can be described in a [participant file](https://bids-specification.readthedocs.io/en/stable/modality-agnostic-files/data-summary-files.html#participants-file) in the root directory of the dataset.
- Make sure to add all the [modality agnostic files](https://bids-specification.readthedocs.io/en/stable/modality-agnostic-files.html) the BIDS format requires, such that your experiment and dataset is properly documented (see also the guidelines [here](#research-data-in-bids)).
- For fMRI experiments, you can find a detailed in-lab example on how to do this for fMRI data [here](../fmri/analysis/fmri-bids-conversion.md). If possible (i.e., if it doesn't impact your research results), [deface your images](https://admin.kuleuven.be/privacy/en/studpers/pae/pseudonymisation#autotoc-item-autotoc-5) in this step to make the data more pseudonymous.  
- Note that you can include additional subdirectories within your `BIDS/` directory, such as a `stimuli/` directory [to store your stimulus files](https://bids-specification.readthedocs.io/en/stable/modality-agnostic-files/events.html#stimuli-directory), or a `docs/` directory with supporting documents (e.g., test protocol, reports, presentations). The latter is not formally part of BIDS, but can be added to a to `.bidsignore` file to exclude from BIDS validation. You can also decide to keep this outside of the `BIDS` folder but save it in the Sharepoint project folder instead.
- Once you are ready, you can check whether your folder is BIDS compatible [here](../fmri/analysis/fmri-bids-conversion.md#10-validating-your-bids-structure).

### 2. Backup to ManGO

Push the data in your `sourcedata/` and `BIDS/` folders on Sharepoint to ManGO (central storage) **on a regular basis** during data collection (e.g., every week or after N participants). See [this page](mango_active.md) for more information on how to do that.

!!! warning "Important"
    Only pseudonymized data can be transferred to ManGO. Do not transfer your `confidential/` folder: this information should stay on Sharepoint only and should definitely not be in further back-ups or hard drives that you carry around. The `confidential/` folder might be deleted once it is no longer necessary to keep your pseudonymization key (to be discussed with your PI based on your ethics application).

!!! Tip
    You don't have to delete anything from Sharepoint after the transfer (back-up), but if you need more space you can consider deleting intermediate steps that can be reproduced based on the raw data and essential scripts.

## Data preprocessing & analysis {#data-preprocessing-analysis}

If the different steps below are followed in quick succession (or certain steps are done several times), repeated downloads/uploads make less sense and might be cumbersome. Therefore, they may be omitted, but researchers should keep in mind that ManGO is the main storage location for the research data and should thus be kept up to date.​

Depending on the workflow, you may want to [mount the ManGO platform as a virtual folder](https://rdm-docs.icts.kuleuven.be/mango/clients/sftp_clients.html) and read the data from that point rather than (re)downloading the data. ManGO Drive and ownCloud, which show ManGO in your file explorer, are described on [ManGO for active research data](mango_active.md#accessing-mango-through-your-file-explorer).​

Throughout the process, you should make sure that any new or modified scripts and analysis code are uploaded to the **GitHub environment** (see the page on [version control](../coding/version-control.md)).

### 1. Download data

Download the data from Sharepoint or ManGO to a local computer (e.g., your laptop, a more performant local computer or the [HPC infrastructure](../fmri/analysis/fmri-hpc.md)).

### 2. Preprocess data

Preprocess the data (see the guidelines for [setting up your fMRI analysis environment](../fmri/analysis/fmri-setup-env.md), [preprocessing of fMRI data](../fmri/analysis/fmri-prepocessing-qa.md) and [preprocessing of EEG data](../eeg/analysis/eeg-preprocessing.md)).

### 3. Perform analysis

- For fMRI data, perform first-level (subject) analysis and second-level (group) analysis (via the [SPM GUI](../fmri/analysis/fmri-glm.md) or a [batch script](../fmri/analysis/fmri-glm-script.md)). If applicable, define ROIs (see [this page](../fmri/analysis/fmri-rois.md)), and perform multi-variate analysis (see [this page](../fmri/analysis/fmri-mvpa.md)).
- For EEG data, you can find the analysis guidelines [here](../eeg/eeg-analysis.md).
- For purely behavioural data, process them through your programming script (R, Matlab, Python).

### 4. Store preprocessing outputs

Organize and store all relevant preprocessing scripts and outputs in the appropriate `BIDS/` folders on your Sharepoint (preferably in open formats where feasible, with relevant metadata included).

- All outputs from preprocessing can be stored in a `derivatives/` folder in the main BIDS dataset root following [BIDS conventions](https://bids-specification.readthedocs.io/en/stable/derivatives/introduction.html).
- Create one subfolder per pipeline (e.g., `fmriprep/`, `fmriprep-mriqc/`, `fmriprep-spm/`, `fmriprep-spm-cosmomvpa/`, `rois/`).
- Each subfolder must include a `dataset_description.json` file describing how the data were generated (e.g., software, version, pipeline). Optionally, include a `README` file for additional context or explanations.
- Any code used to generate the derivatives from the source data (e.g., the analysis scripts and pipelines), may be included in a `code/` subdirectory. Extra documentation (and relevant images) may be included in a `docs/` subdirectory. Logs from running the code or other commands may be stored in a `logs/` subdirectory.

### 5. Upload & clean up

Push the resulting data to ManGO using your preferred client and clear any data from your local device or the HPC environment.

## Data sharing (when publishing)

When your study is ready for publication, share the dataset via [RDR](RDR_sharing.md):

<div class="steps-list" markdown>

1. **Pseudonymize** your data: for fMRI, follow [this guide](../fmri/analysis/fmri-anonymization.md) (defacing, metadata scrubbing, participant review)
2. **Package** the dataset into ZIP bundles (see the [RDR guide](RDR_sharing.md#step-3-prepare-zip-files))
3. **Upload** to RDR and fill in the required metadata
4. **Link** the RDR DOI in your paper and code repository
5. **Publish** the RDR dataset alongside your paper

</div>

See the full step-by-step guide at [RDR for data sharing](RDR_sharing.md).

## Documentation expectations

### Guiding principle

Documentation should allow a new lab member or external researcher to understand what the data or files are, how they were created, and how they can be reused, without additional guidance from the original researcher.

### Non-research project files  

For non-research data stored on SharePoint or FriGO, documentation related to those files should be provided in the root directory of each project (e.g. a README) and include:

- A short description of the files and their purpose
- An overview of the folder structure with subfolder content and naming conventions
- Types of files present (e.g. administrative documents, templates, meeting notes, stimuli)
- Notes on what is final, ongoing, or obsolete
- References to related research data, scripts, or repositories if applicable  

Note-taking can be done using e.g. Obsidian (in the open `.md` format) and included in a `/doc` folder added to `.bidsignore`  to exclude it from BIDS validation.

### Research data in BIDS

For research data organized in BIDS format, documentation should include:

- Study description, data modalities (e.g. MRI, EEG, behavioural, eye-tracking, DNN), number and type of participants (including key inclusion/exclusion criteria), stimuli, acquisition parameters/protocol, main experimental conditions/tasks, preprocessing/analysis steps
- BIDS-required metadata and sidecar files: dataset description, participant information, modality-specific metadata, event files, data dictionaries
- Make sure that the documentation covers all data stages: raw data (ground truth), derived data from preprocessing, intermediate and final analysis outputs
- A README in the root directory explaining folder structure, relationship between raw and derived data, essential vs optional/legacy files, important notes/remarks (e.g., missing files). This is the primary place for free-form notes ensuring that the dataset remains understandable to other humans (<-> machines)
- References/links to preprocessing/analysis scripts, software versions/pipelines used, and external repositories

### Scripts and research software

For scripts and research software, documentation should include:

- A top-level README describing the purpose of the code, which part of the project it relates to, and the expected inputs and outputs
- Clear instructions on how to run the scripts or pipeline, dependencies, software requirements/versions, and configuration files or parameters that need to be set
- Inline comments or additional documentation explaining non-trivial processing steps, key analysis decisions, assumptions or known limitations
- An indication of which scripts are final/reproducible vs exploratory/deprecated/superseded

### Datasets published in public repositories

For projects hosted on public (trusted) repositories, documentation should include:

- A README in the root describing data modality/format, how the data were collected and processed, repository structure (folders and files), and relationship of raw vs derived data  
- Metadata fields completed in the repository interface, including authorship, affiliations, keywords, subject areas, licensing, access restrictions/conditions, ethical/legal considerations, citation instructions for reuse, contact person(s)
- A clear indication of restricted vs open files  
- References to related publications, datasets, or code repositories
