# fMRI workflow example

This page describes one finished study on chess expertise, scanned on the old Philips scanner (MR8). Read it to see how the steps of this wiki fit together, from collecting the scans to whole-brain decoding results on inflated cortical surfaces. It is not a protocol to copy: at MR11 the data come from XNAT (see [Getting your data](../fmri-procedure.md#getting-your-data-xnat)), and the details that held only for MR8 are on the [MR8 (decommissioned)](../fmri-mr8.md) page.

The full code is available in the [chess-expertise-2025 GitHub repository](https://github.com/costantinoai/chess-expertise-2025). For setting up your environment and tools, see [Set up your environment](./fmri-setup-env.md) and [Coding practices](../../coding/environment-setup.md#setting-up-a-conda-environment).

---

## 1. Collecting raw data at the hospital

The first thing you do after a scanning session is collect the data from the hospital computers: fMRI scans (DICOMs), behavioural log files, and — in this study — eye-tracking recordings. Before anything leaves the hospital, you anonymize all filenames to remove any personal identifiers. The raw files are then organized into a `sourcedata/` folder with separate subfolders for each data type (`nifti/`, `bh/`, `et/`).

For the practical details of what happens in the scanning room, see [MR11 scanning procedure](../fmri-procedure.md). For how to organize your raw data, see [Organise your project folder](fmri-general.md).

---

## 2. Converting everything to BIDS

With raw data in hand, the next step is converting it all into a standardized [BIDS](https://bids.neuroimaging.io/) structure. This involves three conversions:

- **fMRI data**: This study used `dicm2nii` in MATLAB to convert DICOMs to NIfTI files and generate JSON sidecars (for MR11 data the wiki uses dcm2niix, see [BIDS conversion](fmri-bids-conversion.md)). For the first subject, you create template JSON files; subsequent subjects reuse those templates.
- **Behavioural data**: A custom script parses the `.mat` log files from the task and produces `events.tsv` files with `onset`, `duration`, and `trial_type` columns.
- **Eye-tracking data**: EDF files from the EyeLink system are converted to ASC format using the EyeLink API, then organized following the (still draft) BEP020 convention.

After conversion, always run the [BIDS Validator](https://bids-standard.github.io/bids-validator/) to catch any issues.

:material-arrow-right: Full guide: [BIDS conversion](fmri-bids-conversion.md), including the [eye-tracking section](fmri-bids-conversion.md#11-converting-eye-tracking-data-to-bids).

---

## 3. Quality control with MRIQC

Before investing hours in preprocessing, you want to check data quality. MRIQC generates per-subject quality reports with metrics like SNR, motion estimates, and artifact indicators. You can then run group-level analysis to compare subjects and use the MRIQC classifier to flag problematic datasets. In this study, several subjects were excluded at this stage due to excessive motion.

:material-arrow-right: Commands and interpretation: [Pre-processing and quality assessment: MRIQC](fmri-prepocessing-qa.md#quality-assessment-with-mriqc).

---

## 4. Preprocessing with fMRIPrep

fMRIPrep handles the heavy lifting: motion correction, slice timing correction, spatial normalization, and (optionally) surface reconstruction via FreeSurfer. In this pipeline, we requested three output spaces — `MNI152NLin2009cAsym:res-2` for group analyses, `anat` for subject-space analyses, and `fsnative` for surface data. Processing takes roughly 4–8 hours per subject depending on hardware.

After each subject completes, check the HTML report carefully — especially the registration overlays and framewise displacement plots.

:material-arrow-right: Setup, resource tips, and report interpretation: [Pre-processing and quality assessment: fMRIPrep](fmri-prepocessing-qa.md#preprocessing-with-fmriprep). To run it on the cluster, see [fMRIPrep on the HPC](fmri-hpc.md).

---

## 5. Eye-tracking extraction with bidsmreye

This study also used `bidsmreye`, a tool that extracts gaze position directly from the eye region in BOLD images using a deep learning model. It runs as a post-processing step on fMRIPrep outputs and provides eye-tracking estimates even when no external eye-tracker was used (or as a complement to external recordings).

:material-arrow-right: Docker command and usage notes: [Pre-processing and quality assessment: bidsmreye](fmri-prepocessing-qa.md#estimate-gaze-from-the-fmri-images-with-bidsmreye).

---

## 6. First-level GLM

With preprocessed data, the next step is fitting a General Linear Model (GLM) in SPM to obtain beta images for each experimental condition. A custom script (`chess-glm/01_spm_glm_firstlevel.m`) automates the full pipeline: gunzipping fMRIPrep outputs, optional smoothing, design matrix construction (incorporating confound regressors from fMRIPrep), model estimation, and contrast specification.

After running the GLM, it's important to open SPM's Results interface and verify that the design matrix looks correct: no overlapping conditions, right number of runs, confounds at the end of each run, and contrast weights assigned properly.

:material-arrow-right: Full guide: [GLM in SPM - GUI](fmri-glm.md) and [GLM in SPM - scripting](fmri-glm-script.md). For visualizing results on brain volumes or surfaces, see the [activation visualization section](fmri-glm.md#visualizing-activations-on-volume-or-surface).

---

## 7. Defining ROIs with the Glasser parcellation

For the MVPA, we needed Regions of Interest covering the entire cortex. We used the [Glasser2016 parcellation](https://figshare.com/articles/dataset/HCP-MMP1_0_projected_on_fsaverage/3498446) (HCP-MMP1.0), which provides 180 anatomically defined parcels per hemisphere. For this study, we projected the atlas from `fsaverage` onto each subject's native space using an automated shell script, since we ran analyses in subject space. If you're working in MNI space instead (which is the more common case), a ready-made volumetric MNI atlas is available — see the [ROIs page](fmri-rois.md#hcp-glasser-parcellation-hcp-mmp10) for details.

:material-arrow-right: All ROI methods: [Regions of interest](fmri-rois.md), including the [Glasser parcellation section](fmri-rois.md#hcp-glasser-parcellation-hcp-mmp10).

---

## 8. Whole-brain MVPA decoding

With beta images and ROIs in hand, we ran independent cross-validated SVM classification in each of the 180 Glasser parcels per hemisphere (`chess-mvpa/01_roi_mvpa_subject.m`). This tells us which brain regions carry information about the experimental conditions (in this case, chess expertise).

The results are saved as decoding accuracy per ROI in a BIDS-compatible `derivatives/mvpa` structure.

:material-arrow-right: MVPA concepts and tutorial: [MVPA in Python](fmri-mvpa-python.md) or [in MATLAB](fmri-mvpa.md).

---

## 9. Hierarchical aggregation, significance testing, and visualization

The Glasser parcellation has a built-in hierarchy: the 180 fine-grained parcels group into larger cortical regions, which in turn group into broad cortical divisions. We leveraged this by running the analysis at the finest level and then aggregating upward:

1. **Fine-grained (Level 1)**: Decoding accuracy in each of the 180 parcels per hemisphere.
2. **Intermediate (Level 2)**: Averaged accuracy across parcels belonging to the same larger region.
3. **Coarse (Level 3)**: Averaged across broad cortical divisions.

At each level, significance was tested against chance, and the results were plotted on inflated brain surfaces:

![Decoding Example](../../../assets/combined_brain_grid.png)
