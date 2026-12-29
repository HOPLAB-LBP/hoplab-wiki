# Organise your project folder

<div class="timeline" markdown>

1. **Set up your environment** *0. Organise your project folder*
2. [BIDS conversion](fmri-bids-conversion.md)
3. [Pre-processing and quality assessment](fmri-prepocessing-qa.md)
4. [GLM in SPM](fmri-glm.md)
5. [Regions of interest](fmri-rois.md)
6. [Multivariate analysis](fmri-mvpa-python.md)

</div>

This page shows the folder structure we use for an fMRI project and how to store the raw data in it. Set it up before you convert your data to BIDS.

!!! tip "Bring an encrypted drive"
    Bring an encrypted SSD or USB drive to the hospital. At MR11 you download the DICOMs from XNAT at the PC in preparation room 1, and you copy your behavioural log files from the stimulus PC (see [Getting your data](../fmri-procedure.md#getting-your-data-xnat)).

!!! info "Where your data come from"
    MR11 (Siemens) sends DICOMs to XNAT (see [Getting your data](../fmri-procedure.md#getting-your-data-xnat)). The 7T is a GE scanner (see [Flanders 7T](../fmri-7t.md)). Notes for older Philips datasets are on the [MR8 archive page](../fmri-mr8.md).

---

External resources and tutorials are on the [Analysis workflow](index.md#additional-resources). For NaN values in JSON files, see [Common Issues with fMRIPrep and MRIQC](fmri-prepocessing-qa.md#common-issues-with-fmriprep-and-mriqc).

---

## How to Store Raw Data

### Folder Structure

Our lab uses a specific folder structure for fMRI projects. Here's an overview:

<div class="file-tree" markdown>

- `Project_Name/`
    - `sourcedata/` Contains raw data for each subject
        - `sub-xx/`
            - `dicom/` DICOM files collected from the scanner
            - `dicom_anon/` Anonymised DICOM files
            - `bh/` Behaviour
            - `et/` Eye-tracking data
            - `nifti/` The files after the DICOM conversion
    - `BIDS/` Organized according to BIDS specification
        - `derivatives/` Stores processed data
            - `bidsmreye/`
            - `fastsurfer/`
            - `fmriprep/`
            - `fmriprep-mriqc/`
            - `fmriprep-spm/`
            - `fmriprep-spm-cosmomvpa/`
            - `rois/`
        - `sub-xx/`
            - `anat/`
            - `func/`
    - `code/` Contains analysis scripts and utilities
        - `misc/`
        - `utils/`
    - `temp/` Temporary directories for various processing steps
        - `temp_fmriprep/`
        - `temp_spm/`
        - `temp_bidsmreye/`
        - `temp_mriqc/`

</div>

!!! tip "Create the folder structure"

    To create this folder structure, you can use the following bash script:

    ``` bash title="create_fmri_structure.sh" linenums="1"
    # Create main project directory
    mkdir -p Project_Name

    # Navigate to the project directory
    cd Project_Name

    # Create sourcedata structure
    mkdir -p sourcedata/sub-xx/{dicom,dicom_anon,nifti,bh,et}

    # Create BIDS structure
    mkdir -p BIDS/sub-xx/{anat,func}
    mkdir -p BIDS/derivatives/{bidsmreye,fastsurfer,fmriprep,fmriprep-spm,fmriprep-spm-cosmomvpa,fmriprep-mriqc,rois}

    # Create code structure
    mkdir -p code/{misc,utils}

    # Create temp structure
    mkdir -p temp/{temp_fmriprep,temp_spm,temp_bidsmreye,temp_mriqc}

    echo "Folder structure created successfully!"
    ```

    Save this script as `create_fmri_structure.sh` and run it using:

    ```bash
    bash create_fmri_structure.sh
    ```

The project folder itself is set up in the [Study workflow](../../rdm/SOPs.md#2-create-project-folder-sharepoint).

To avoid errors during BIDS conversion, store the raw data (e.g., data collected from the scanner, behavioural measures, eye-tracking) with the following folder structure:

```bash
sourcedata
└── sub-41
    ├── bh
    │   ├── 20240503104938_log_41-1-2_exp.tsv
    │   ├── 20240503105558_41_1_exp.mat
    │   ├── 20240503105640_log_41-2-1_exp.tsv
    │   ├── 20240503110226_41_2_exp.mat
    │   ├── 20240503110241_log_41-3-2_exp.tsv
    │   ├── 20240503110825_41_3_exp.mat
    │   ├── 20240503110851_log_41-4-1_exp.tsv
    │   ├── 20240503111433_41_4_exp.mat
    │   ├── 20240503111450_log_41-5-2_exp.tsv
    │   └── 20240503112032_41_5_exp.mat
    └── nifti
        ├── sub-41_WIP_CS_3DTFE_8_1.nii
        ├── sub-41_WIP_Functional_run1_3_1.nii
        ├── sub-41_WIP_Functional_run2_4_1.nii
        ├── sub-41_WIP_Functional_run3_5_1.nii
        ├── sub-41_WIP_Functional_run4_6_1.nii
        └── sub-41_WIP_Functional_run5_7_1.nii
```

!!! tip "Folder Structure"
    Ensure each subject’s data is organized as shown above to minimize errors during BIDS conversion. Store all behavioural and NIfTI files under `sourcedata`.

---

Next Step --> [Set up your environment](fmri-setup-env.md)

<!--
__TODO__: [Andrea] Add GE (7T) notes for BIDS conversion (which fields dcm2niix fills), and where to find sequence parameters on the Siemens console. The MR11 fields are on the BIDS conversion page, step 7.
-->
