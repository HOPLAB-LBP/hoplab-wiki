# Pre-processing and quality assessment

<div class="timeline" markdown>

1. [Set up your environment](fmri-setup-env.md)
2. [BIDS conversion](fmri-bids-conversion.md)
3. **Pre-processing and quality assessment** *you are here*
4. [GLM in SPM](fmri-glm.md)
5. [Regions of interest](fmri-rois.md)
6. [Multivariate analysis](fmri-mvpa-python.md)

</div>

## Preprocessing & Quality Assessment Overview

In this page, you will learn how to preprocess fMRI data using [fMRIPrep](https://fmriprep.org/en/stable/) and perform quality assessment with [MRIQC](https://mriqc.readthedocs.io/en/stable/). We will cover:

<div class="steps-list" markdown>

1. **[Running fMRIPrep](#preprocessing-with-fmriprep)**  
    Step-by-step guide to run fMRIPrep, including the required command structure, key options, and output directory organization.
2. **[Performing Quality Control with MRIQC](#quality-assessment-with-mriqc)**  
    Use MRIQC to assess the quality of your MRI data. Identify potential artifacts and ensure data suitability for further analysis.
3. **[Interpreting fMRIPrep Outputs](#fmriprep-html-report)**  
    Understand the content of the fMRIPrep HTML report, including motion parameters, anatomical alignment, and other key quality checks.
4. **[Reviewing MRIQC Reports](#mriqc-html-report)**  
    Learn how to interpret MRIQC's visual reports and quality metrics, such as SNR and temporal SNR, to evaluate the data's integrity.
5. **[Troubleshooting Common Issues](#common-issues-with-fmriprep-and-mriqc)**  
    Find solutions to common challenges with fMRIPrep and MRIQC, including memory management and output interpretation.
6. **[Next Steps: GLM Analysis](./fmri-glm.md)**  
    Once your data is preprocessed and quality-checked, move on to first-level analysis with the General Linear Model.

</div>

- **[fMRIPrep Documentation](https://fmriprep.org/en/stable/)**  
  Get detailed insights into the preprocessing steps, output formats, and recommended practices.

- **[MRIQC Documentation](https://mriqc.readthedocs.io/en/stable/)**  
  Explore MRIQC's metrics and recommendations for improving MRI data quality.

- **[NeuroStars Community](https://neurostars.org/tags/fmriprep)**  
  A valuable resource for troubleshooting and community discussions related to fMRIPrep and MRIQC.

- **[YouTube: Reviewing fMRIPrep Outputs](https://www.youtube.com/watch?v=fQHEKSzFKDc)**

!!! tip
    Before proceeding, ensure that your fMRI data is converted into **BIDS format**. Refer to [BIDS conversion](./fmri-bids-conversion.md) for more details.

---

## Preprocessing with fMRIPrep

### Before you start: MP2RAGE scans

If your anatomical scan is an MP2RAGE, the images from the scanner cannot go into fMRIPrep as they are: open the box below. With a standard MPRAGE, skip it and go to step 1.

??? info "MP2RAGE: make a clean T1 and reconstruct the surfaces with FastSurfer"
    **How to tell.** The series names contain `mp2rage`, and one scan gives several images: `INV1`, `INV2`, `UNI_Images` and `UNI-DEN`. A standard MPRAGE gives a single T1w image.

    **Why the scanner's images are not enough.** The scanner computes a "uniform" image (`UNI`) from two images acquired at different inversion times (`INV1` and `INV2`). The UNI image has very good grey/white contrast inside the brain, but wherever there is little signal (air, bone) it is filled with salt-and-pepper noise. That noise is a problem for registration and automatic segmentation ([O'Brien et al., 2014](https://doi.org/10.1371/journal.pone.0099676)).

    <figure markdown="span">
      ![Coronal, sagittal and axial views of an MP2RAGE UNI image: the brain has clear grey/white contrast, and everything around it is filled with speckled noise](../../../assets/fmri/mp2rage-uni-background-noise.png){ width="380" .img-border }
      <figcaption>The UNI image of an MP2RAGE scan at MR11: good contrast in the brain, salt-and-pepper noise around it.</figcaption>
    </figure>

    The scanner also exports a denoised version, `UNI-DEN`, which looks like the obvious input. Its background is clean, but its grey/white contrast is weaker than in the UNI image, most of all in medial regions. Surface reconstruction finds the cortex from that contrast. Where it is too weak, parts of the cortex are left out of the surfaces, and with UNI-DEN images this happens in the medial temporal lobe. The run still finishes, so nothing warns you: every output sampled on the surface (`fsnative`, `fsaverage`, CIFTI) simply has no data from those regions. Volume outputs suffer less, but tissue segmentation is better with a clean image there too.

    The fix has two parts. First, make your own clean T1: the UNI image with its background removed, which keeps the UNI contrast. Second, reconstruct the surfaces with FastSurfer before you run fMRIPrep.

    <figure markdown="span">
      ![Two sets of coronal, sagittal and axial views of the same brain: in the UNI-DEN image grey and white matter are hard to tell apart in the middle of the brain, in the clean T1 they are clearly separated](../../../assets/fmri/mp2rage-uni-den-vs-clean.png){ width="700" .img-border }
      <figcaption>The scanner's UNI-DEN image (left) and the clean T1 made with the steps below (right), same participant and same slices.</figcaption>
    </figure>

    **Part 1: make the clean T1.** You need MATLAB, [SPM12](https://www.fil.ion.ucl.ac.uk/spm/software/spm12/) and the [mp2rage toolbox](https://github.com/benoitberanger/mp2rage) for SPM. The toolbox uses the INV2 image as a mask for the background and has no parameter to tune.

    1. **Install the toolbox** (once). Download it from GitHub and put the folder in the `toolbox` folder of SPM, so that you have `spm12/toolbox/mp2rage`.
    2. **Convert the MP2RAGE series to NIfTI**, as for your other scans (see [BIDS conversion](./fmri-bids-conversion.md)). You need two of them: the UNI image and the INV2 image, uncompressed (`.nii`), because SPM does not read `.nii.gz`. Their BIDS names are `sub-01_UNIT1.nii` and `sub-01_inv-2_MP2RAGE.nii`.
    3. **Remove the background** in MATLAB:

        ```matlab
        % Remove the background noise of an MP2RAGE UNI image (SPM12 + mp2rage toolbox).
        anatDir  = '/path/to/sourcedata/sub-01/anat';   % folder with the two images
        uniFile  = fullfile(anatDir, 'sub-01_UNIT1.nii');
        inv2File = fullfile(anatDir, 'sub-01_inv-2_MP2RAGE.nii');

        spm('defaults', 'FMRI');
        spm_jobman('initcfg');

        % "psedomask" is the toolbox's own spelling of the method that masks with INV2.
        matlabbatch{1}.spm.tools.mp2rage.rmbg.method.psedomask.INV2 = {[inv2File ',1']};
        matlabbatch{1}.spm.tools.mp2rage.rmbg.method.psedomask.UNI  = {[uniFile ',1']};
        matlabbatch{1}.spm.tools.mp2rage.rmbg.output.prefix = 'clean_';   % written next to the UNI image
        matlabbatch{1}.spm.tools.mp2rage.rmbg.show = 'no';                % 'yes' opens a figure with the result

        spm_jobman('run', matlabbatch);
        ```

        For several participants, put these lines in a loop over subjects.

    4. **Check the result.** The output is `clean_sub-01_UNIT1.nii`, in the same folder. Open it in a viewer (for example MRIcroGL): the background should be dark, and the brain should look like the UNI image.
    5. **Use it as your T1w.** Copy the clean image to the `anat` folder of your BIDS dataset as `sub-01_T1w.nii`, with the JSON sidecar of the UNI image renamed in the same way. Keep the original MP2RAGE images in `sourcedata`.

    **Part 2: reconstruct the surfaces with FastSurfer.** fMRIPrep reconstructs the cortical surfaces with FreeSurfer. [FastSurfer](https://github.com/Deep-MI/FastSurfer) ([Henschel et al., 2020](https://doi.org/10.1016/j.neuroimage.2020.117012)) does the segmentation with deep-learning networks and then builds the surfaces with a pipeline based on FreeSurfer. We use it for MP2RAGE data because it handles these images better than FreeSurfer's own segmentation. It needs Docker, a FreeSurfer licence file and, to be fast, a GPU.

    ```sh
    docker run --rm --gpus all -u 0:0 \
        -v /path/to/BIDS/sub-01/anat:/data \
        -v /path/to/derivatives/fmriprep/sourcedata/freesurfer:/output \
        -v /path/to/license.txt:/fs_license/license.txt:ro \
        deepmi/fastsurfer:latest \
        --fs_license /fs_license/license.txt \
        --t1 /data/sub-01_T1w.nii \
        --sid sub-01 \
        --sd /output \
        --threads 8 --allow_root
    ```

    The reconstruction goes to `sourcedata/freesurfer` inside the fMRIPrep output folder. fMRIPrep looks there first: when it finds a finished reconstruction for a participant it reuses it and skips its own. Now run fMRIPrep as in step 2 below, with the same output folder.

    If every session has its own anatomical scan, run FastSurfer once per session with `--sid sub-01_ses-01`, and add `--subject-anatomical-reference sessionwise --fs-no-resume` to the fMRIPrep command, so that each session keeps its own surfaces.

### 1. Setting Up fMRIPrep

To use fMRIPrep, ensure that you have:

- **Docker** (or **Singularity** for [HPC environments](fmri-hpc.md)).
- Installed the `fmriprep-docker` wrapper for easier command-line usage:
  
  ```sh
  pip install fmriprep-docker
  ```

- A valid **FreeSurfer license** (`license.txt`): [register for free](https://surfer.nmr.mgh.harvard.edu/registration.html) and save the file where fMRIPrep can read it. It is needed for surface-based preprocessing.

!!! note "System Requirements"
    fMRIPrep is resource-intensive. For optimal performance, allocate:

    - At least **16 GB RAM** and **4 CPUs**.
    - A **high-speed SSD** for the working directory to improve I/O performance.

For detailed instructions, visit the [fMRIPrep Installation Guide](https://fmriprep.org/en/stable/installation.html).

---

### 2. Running fMRIPrep

Once your environment is ready, you can run fMRIPrep using the following command:

```sh
fmriprep-docker /path/to/BIDS /path/to/derivatives/fmriprep participant \
    --work-dir /path/to/temp_fmriprep \
    --fs-license-file /path/to/license.txt \
    --output-spaces MNI152NLin2009cAsym:res-2 anat fsnative \
    --participant-label <SUBJECT_ID> \
    --n-cpus 8 --mem-mb 16000 --notrack
```

Replace:

- `/path/to/BIDS` with the path to your BIDS directory.
- `/path/to/derivatives/fmriprep` with where you want to store fMRIPrep outputs.
- `<SUBJECT_ID>` with the ID of the subject being processed.

**Time Estimate**: Processing a single subject can take between **4-8 hours** depending on your system’s specifications (e.g., CPU, RAM). Plan accordingly if you have many subjects.

??? question "Why specify output spaces?"
    `--output-spaces` defines the spaces in which your data will be resampled. Common options include:

    - **MNI152NLin2009cAsym**: Standard volumetric template.
    - **anat**: Subject’s native T1w space.
    - **fsnative**: FreeSurfer’s subject-specific surface space.

??? tip "Use CIFTI output for surface data"
    If you plan to run analysis on **surface data**, consider using **CIFTI output images** from fMRIPrep. While this approach hasn’t been directly tested here, CIFTI outputs can provide several advantages:

    - **Surface analysis in SPM** (see [this](https://neurostars.org/t/analyzing-func-gii-files-with-spm12/852/2) conversation on Neurostars).
    - **CIFTI images** include cortical BOLD time series projected onto the surface using templates like the **Glasser2016 parcellation** (which is also used for MVPA).
    - This method allows for direct analysis of surface data in formats like `.gii`, which can be compatible with **SPM** for further analysis.
    - Using CIFTI outputs could simplify the process of obtaining **surface-based parcellations** and make the data more directly usable in subject space, potentially eliminating the need for complex and time-consuming transformations.
    - It may also provide a **more accurate representation of cortical activity** by avoiding interpolation errors that can occur when mapping from volume to surface space.

    If you decide to explore this option, make sure to include the cifti flag in `--output-spaces` when running `fmriprep-docker`. This setup will produce CIFTI files (`.dtseries.nii`) along with standard volumetric outputs, giving you flexibility in how you proceed with your analysis.

??? warning "Allocating resources to fMRIPrep"
    **Running fMRIPrep is resource and time intensive**, especially with high-resolution data. Here are some practical tips to optimize the process:

    - **Optimize Resource Allocation**: Adjust the `--n-cpus` and `--mem-mb` arguments to make the best use of your available hardware:
        - **n-cpus**: Allocate about 70-80% of your CPU cores to avoid system slowdowns (e.g., `--n-cpus 12` on a 16-core system).
        - **mem-mb**: Use around **80-90% of your total RAM**, leaving some free for the operating system (e.g., `--mem-mb 32000` on a 40 GB system).

    - **Monitor Resource Usage**: While running fMRIPrep, open a system monitor like **Task Manager** (Windows), **Activity Monitor** (Mac), or **htop** (Linux) to observe CPU and memory usage:
        - Aim for **high CPU usage** (close to maximum) and **RAM usage** that is slightly below your system’s capacity.
        - If memory usage exceeds available RAM, the process might crash due to **Out of Memory (OOM)** errors or cause **disk space issues** if using a `--work-dir` that fills up.

    - **Adjust Settings if Necessary**: If you encounter OOM errors or the process is slower than expected:
        - **Lower `--mem-mb`**: Decrease memory allocation incrementally (e.g., by 2-4 GB at a time).
        - **Reduce `--n-cpus`**: Using fewer cores can help balance the load and prevent crashes.
        - **Use a dedicated `--work-dir`**: Specify a work directory on a **high-speed SSD** or similar to reduce I/O bottlenecks and ensure there’s enough disk space for temporary files.

### 3. Output Structure and Files

After running fMRIPrep, the output will be in the `derivatives/fmriprep` folder. This includes:

- **Preprocessed anatomical images** (`T1w`, `T2w`).
- **Preprocessed functional images** (BOLD series).
- **Confounds**: `.tsv` files containing motion parameters and other potential noise regressors.
- **Reports**: `sub-xx.html` files with a summary of the preprocessing.

Refer to the [fMRIPrep Output Documentation](https://fmriprep.org/en/stable/outputs.html) for more information.

---

## Quality Assessment with MRIQC

### 1. Running MRIQC

MRIQC helps identify potential issues in your data by generating quality metrics. Run MRIQC using Docker with the following command:

```sh
docker run -it --rm \
    -v /path/to/BIDS:/data:ro \
    -v /path/to/derivatives/fmriprep-mriqc:/out \
    nipreps/mriqc:latest /data /out participant \
    --participant-label <SUBJECT_ID> --nprocs 8 --mem-gb 16 --verbose-reports
```

This command will analyze individual subjects and save the results in the specified output directory. Replace the paths as appropriate.

!!! tip "Running Group-Level Analysis"
    After processing individual subjects, you can run a group-level analysis to compare metrics across subjects:

    ```sh
    docker run -it --rm \
        -v /path/to/BIDS:/data:ro \
        -v /path/to/derivatives/fmriprep-mriqc:/out \
        nipreps/mriqc:latest /data /out group \
        --nprocs 8 --mem-gb 16 --verbose-reports
    ```

??? example "MRIQC batch script with subject exclusion, group analysis, and classifier"
    The following script runs MRIQC for multiple subjects (skipping excluded ones), then runs group-level analysis and the MRIQC classifier:

    ```sh linenums="1" title="mriqc_batch.sh"
    #!/bin/bash
    for i in {0..40}; do
        if [ $i -eq 0 ] || [ $i -eq 5 ] || [ $i -eq 14 ] || [ $i -eq 31 ]; then
            continue
        fi
        subID=$(printf "sub-%02d" $i)
        echo "Processing $subID"
        docker run -it --rm \
            -v /data/BIDS:/data:ro \
            -v /data/BIDS/derivatives/fmriprep-mriqc:/out \
            -v /temp_mriqc:/scratch \
            nipreps/mriqc:latest /data /out participant \
            --participant-label ${subID} \
            --nprocs 16 --mem-gb 40 --float32 \
            --work-dir /scratch \
            --verbose-reports --resource-monitor -vv
        sleep 0.5
    done

    echo "Running group analysis"
    docker run -it --rm \
        -v /data/BIDS:/data:ro \
        -v /data/BIDS/derivatives/fmriprep-mriqc:/out \
        -v /temp_mriqc:/scratch \
        nipreps/mriqc:latest /data /out group \
        --nprocs 16 --mem-gb 40 --float32 \
        --work-dir /scratch \
        --verbose-reports --resource-monitor -vv

    sleep 0.5

    echo "Running classifier"
    # The classifier left MRIQC in version 22.0.0 (it is now the separate package MRIQC-learn),
    # so this call uses the old image.
    docker run \
        -v /temp_mriqc:/scratch \
        -v /data/BIDS/derivatives/fmriprep-mriqc:/resdir \
        -w /scratch --entrypoint=mriqc_clf poldracklab/mriqc:latest \
        --load-classifier -X /resdir/group_T1w.tsv
    ```

    Adapt the subject range, exclusion list, paths, and resource parameters (`--nprocs`, `--mem-gb`) to match your dataset and system.

    !!! warning
        MRIQC versions before 24.0.2 could write `NaN` into their JSON output: see [MRIQC: NaN values in JSON files](#common-issues-with-fmriprep-and-mriqc) under the common issues.

### 2. Understanding MRIQC Outputs

MRIQC generates:

- **Visual reports** (`sub-xx.html`) for each subject.
- **CSV files** with quality metrics.
- **Group-level metrics** for overall dataset quality.

Refer to the [MRIQC Documentation](https://mriqc.readthedocs.io/en/stable/) for a detailed explanation of each metric.

---

## fMRIPrep HTML Report

After running fMRIPrep, the outputs will be stored in the `derivatives/fmriprep` directory, with each subject's data organized into subfolders like `sub-01`. These folders contain both the preprocessed functional and anatomical data, alongside JSON files with metadata.

 Each subject’s report (`sub-xx.html`) includes:

- **Registration Plots**: Check the alignment of functional and anatomical images.
- **Field Map Corrections**: Review the effect of susceptibility distortion corrections.
- **Motion Correction**: Look for high motion frames using **Framewise Displacement (FD)** plots.

??? note "What is Framewise Displacement (FD)?"
    FD is a measure of head movement between frames. High FD values indicate potential motion artifacts.

Let’s walk through the key components of the output and how to interpret the HTML summary reports.

### 1. Output Directory Structure

Within each subject's directory (`sub-01`):

- **`anat/` folder**: Contains anatomical images, including normalized versions (e.g., `MNI152` template) and images in native space.
- **`func/` folder**: Contains functional data for each run, including:
  - **Confound Regressors** (`.tsv`): Time series of noise estimates like white matter and cerebrospinal fluid (CSF).
  - **Preprocessed Functional Images**: Aligned to templates like `MNI152`.
  - **Brain Masks**: Estimated masks for the brain, used in further analyses.

These files will be referenced in the HTML summary report, which provides an overview of the preprocessing steps and quality metrics.

### 2. Opening the HTML Summary Report

To view the HTML report, navigate to `derivatives/fmriprep/sub-01/` and open `sub-01.html` in your browser (double-click it).

The report contains the following sections: **Summary**, **Anatomical**, **Functional**, **About**, **Methods**, and **Errors**. Use the tabs at the top of the report to navigate these sections.

### 3. Understanding the Summary Section

The **Summary** tab includes:

- **Number of Structural and Functional Images**: Lists the number of anatomical and functional images processed.
- **Normalization Template**: Shows the template used for alignment (e.g., `MNI152NLin2009cAsym`).
- **FreeSurfer**: Indicates whether surface-based preprocessing was performed.

Make sure these details match the parameters specified in your fMRIPrep command.

### 4. Anatomical Quality Checks

The **Anatomical** section provides:

- **Brain Mask Overlay**: Displays the brain mask (red outline), gray matter (magenta), and white matter boundaries (blue) overlaid on the anatomical image in sagittal, axial, and coronal views.

![Brain mask overlay in the fMRIPrep report](../../../assets/fmriprep-report-brainmaskoverlay.png)

- **Normalization Check**: A GIF compares the subject’s anatomical image with the MNI template. Ensure that:

  - The outlines of the brain and internal structures (e.g., ventricles) align well.
  - Any misalignment could indicate poor normalization, which may need further inspection.
  
![Normalisation check in the fMRIPrep report](../../../assets/fmriprep-report-normalization.png)

!!! tip
    **Hover over the GIF** to see the back-and-forth comparison between the subject's brain and the template. Look closely at the alignment of internal brain structures.

- **Surface Reconstruction** if you ran the `recon-all` routine in fMRIprep

![Surface reconstruction in the fMRIPrep report](../../../assets/fmriprep-report-surfacerecon.png)

### 5. Functional Quality Checks

In the **Functional** section, you’ll find:

- **Functional-to-Anatomical Alignment**: A GIF shows how well the preprocessed functional images align with the anatomical image.

![Functional-to-anatomical alignment in the fMRIPrep report](../../../assets/fmriprep-report-coreg.svg)

!!! tip "Check for alignment"
    Check for alignment between internal structures like ventricles in the functional and anatomical images. Open the image in a new tab (Right Click on the image -> Open in a new tab) and hover to see the dynamic image.

!!! note "Assessing Alignment"
    Good alignment between functional and anatomical images is crucial for accurate analysis. Pay special attention to lighter fluid-filled regions in the functional image, which should correspond with dark CSF areas in the anatomical image.

- **CompCor Masks**: Displays masks used for **Anatomical Component Correction (aCompCor)**:
  - **White Matter and CSF (Magenta)**: Masks used to extract noise components.
  - **High-Variance Voxels (Blue)**: Used for **Functional Component Correction (fCompCor)**.

### 6. BOLD Summary and Carpet plot

The report includes **time series plots** for various confounds:

- **Global Signal (GS)**: Measures signal fluctuations across the entire brain.
- **CSF Signal (GSCSF)** and **White Matter Signal**: Represent fluctuations in specific tissue types.
- **Motion Metrics (DVARS, Framewise Displacement)**:
  - **DVARS**: Shows changes in BOLD signal intensity from one time point to the next.
  - **Framewise Displacement (FD)**: Tracks the amount of head movement between frames.
  - **Use DVARS and FD** to identify frames with high motion that could affect data quality.

!!! tip
    High motion values often correlate with changes in global signal. Consider including these regressors in your GLM to account for motion-related noise.

The **carpet plot** displays time series of BOLD signals across different brain regions:

- **Cortex** (blue), **Subcortex** (orange), **Gray Matter** (green), and **White Matter/CSF** (red).
- Look for **sudden changes across a column**, which may indicate motion artifacts affecting the entire brain at a particular time point.

![BOLD summary and carpet plot in the fMRIPrep report](../../../assets/fmriprep-report-boldsummary.png)

### 7. Correlation Matrix of Confound Regressors

The report also includes a **correlation matrix** showing relationships between confound regressors:

- High correlations between **CSF** and **motion regressors** may indicate that motion affects CSF signals.
- Use this matrix to decide which regressors to include in your GLM for better noise correction.

!!! note "High Correlations"
    High correlation values may suggest redundancy among some regressors. Consider removing or combining them to avoid overfitting when building your GLM.

![Correlation matrix of confound regressors in the fMRIPrep report](../../../assets/fmriprep-report-confoundscorr.png)

### 8. Making Decisions for Further Analysis

After reviewing the report:

- **Identify Good Quality Runs**: Look for well-aligned images and minimal motion artifacts.
- **Decide on Regressors**: Choose confounds like **DVARS**, **FD**, and **CompCor** components to include in your GLM.

#### How much head motion is too much?

In the lab we exclude whole runs for motion, and we set the limit in voxels. Past studies discarded a run when the head moved from one volume to the next by more than half a voxel ([Martens et al., 2018](https://doi.org/10.1016/j.neuroimage.2017.12.013): 1.25 mm) or by more than one voxel ([Bulthé et al., 2019](https://doi.org/10.1016/j.neuroimage.2018.06.012); [Duyck et al., 2021](https://doi.org/10.1162/jocn_a_01778)). With the one-voxel limit, Bulthé et al. lost no run and Duyck et al. lost one. The chess study excluded no run for motion ([Costantino et al., 2026](https://doi.org/10.1038/s41467-026-74566-z)).

The motion that is left is handled in the first-level GLM. We add the six head-motion parameters, the FD column and the global signal as regressors, as in Costantino et al. (2026). This is the `{'HMP-6', 'FD', 'GS-1'}` set of [`fMRIprepConfounds2SPM`](./fmri-glm.md#creating-confounds-files).

Where you set the limit is a trade-off: a stricter criterion gives cleaner data and removes more of it. Anything between half a voxel and one and a half voxels can be defended, and above one voxel you need strong reasons. Choose the strictest criterion that still keeps enough data. Losing about 20% of the data can be acceptable; if you lose 50%, the criterion is too strict. Participants who move more, such as older adults and patients, may need a more lenient one.

The fMRIPrep report gives you the numbers to apply this, run by run, without extra code. In the BOLD summary of each run, the **FD** trace above the carpet plot is labelled with its maximum and its mean over the run, in mm (for example, `max: 0.958 • mean: 0.136`). FD is the movement of the head from one volume to the next ([Power et al., 2012](https://doi.org/10.1016/j.neuroimage.2011.10.018)), so the maximum FD is the value to compare with a limit like the ones above.

<div class="steps-list" markdown>

1. **Look at every run first.** Write down the mean and the maximum FD of each run of each participant, to see how motion is distributed in your sample and how many runs each possible limit would remove.
2. **Check the mean FD and the carpet plot.** A mean FD above half a voxel (1 mm with 2 mm voxels) is a bad sign, and the carpet plot of such a run usually shows abrupt changes across whole columns. Leave that run out.
3. **Deal with single peaks.** A few isolated peaks do not have to cost you the run. fMRIPrep marks every volume with an FD above 0.5 mm or a standardised DVARS above 1.5 as an outlier, and writes one `motion_outlier_XX` column for each of them in the confounds file. Add those columns to your GLM as regressors, or remove those volumes from the data before the analysis (censoring, also called scrubbing): both take just those volumes out.

</div>

Connectivity analyses are more sensitive to motion: they need a stricter criterion, and the bad volumes removed.

??? info "Thresholds used in the literature"
    Beyond the lab, there is no single accepted threshold. These are the criteria you will meet most often:

    | Source | Data | Criterion |
    |---|---|---|
    | fMRIPrep default | Any | A volume is an outlier if FD > 0.5 mm or standardised DVARS > 1.5. |
    | [Power et al., 2014](https://doi.org/10.1016/j.neuroimage.2013.08.048) | Resting state | Removing volumes with FD > 0.5 mm is called lenient, with FD > 0.2 mm strict. |
    | [Siegel et al., 2014](https://doi.org/10.1002/hbm.22307) | Task fMRI | Removing high-motion volumes helped at every threshold from 0.5 to 1.3 mm, most at FD > 0.9 mm. At 0.3 mm too much data was lost. |
    | [Parkes et al., 2017](https://doi.org/10.1101/156380) | Resting state | Participants excluded with a mean FD > 0.55 mm (lenient), or with a mean FD > 0.25 mm, more than 20% of volumes above 0.2 mm, or any volume above 5 mm (strict). Their mean FD uses the Jenkinson formula, the `rmsd` column of fMRIPrep. |
    | [Jones et al., 2021](https://doi.org/10.1101/2021.10.12.464075) | Task fMRI, several datasets | No single threshold worked best for all datasets. Removing a modest share of volumes (1 to 2%) gave consistent gains; look at how much data a threshold removes. |

!!! question "What confound regressors should I use in my GLM?"
    A common choice is to include at least the 6 Head Motion parameters, and optionally FD and Global Signal ad nuisance regressors in your GLM.  

    See [this awesome NeuroStars conversation](https://neurostars.org/t/confounds-from-fmriprep-which-one-would-you-use-for-glm/326/45) with advice on choosing regressors and relevant resources.

For more details on interpreting fMRIPrep reports, see the [fMRIPrep Outputs Documentation](https://fmriprep.org/en/stable/outputs.html) and discussions on [NeuroStars](https://neurostars.org/tags/fmriprep).

---

## MRIQC HTML Report

The MRIQC report highlights:

- **Summary Image**: A visual overview of key metrics, including **signal-to-noise ratio (SNR)** and **temporal SNR (tSNR)**.
- **Detailed Metrics**: Click through different tabs to examine metrics like **Mean Framewise Displacement**, **EPI-to-T1w registration quality**, and **artifact presence**.

!!! info "Interpreting tSNR"
    Higher **temporal SNR (tSNR)** values indicate better data quality. Typical values range from 30-60 for fMRI. Low tSNR may suggest issues like excessive noise or scanner artifacts. Review the group-level metrics to identify subjects with unusually high motion or low tSNR.

For more information on understanding these metrics, check out the [image quality metrics page of the MRIQC documentation](https://mriqc.readthedocs.io/en/stable/measures.html).

---

## Estimate gaze from the fMRI images with bidsmreye

[bidsmreye](https://bidsmreye.readthedocs.io/) is a tool that can extract eye-tracking information from the eye region of fMRI images using a deep learning model. It operates on fMRIPrep outputs and follows the BIDS convention.

For recordings made with an eye tracker in the scanner, see [Eye tracking during fMRI](../fmri-eyetracking.md).

To run `bidsmreye`, use the following Docker command:

```sh
docker run -it --rm \
    -v /path/to/BIDS/derivatives/fmriprep:/data \
    -v /path/to/temp_bidsmreye:/out \
    cpplab/bidsmreye:0.5.0 \
    /data /out participant all \
    --space T1w \
    --reset_database \
    --verbose
```

Replace the paths as appropriate for your dataset.

!!! note
    In practice, `bidsmreye` has been found to work reliably only when using the `T1w` fMRIPrep output space.

### Output structure

bidsmreye saves its outputs following the [BIDS derivatives](https://bids-specification.readthedocs.io/en/stable/derivatives/introduction.html) convention. After running the `all` (or `generalize` + `qc`) steps, you will find:

``` { .text .nowrap }
derivatives/bidsmreye/
├── dataset_description.json
├── group_eyetrack.tsv                         # group-level QC summary
└── sub-01/
    └── ses-01/
        └── func/
            ├── sub-01_ses-01_task-<task>_desc-<model>_eyetrack.tsv    # gaze time series
            ├── sub-01_ses-01_task-<task>_desc-<model>_eyetrack.json   # sidecar metadata + QC
            └── sub-01_ses-01_task-<task>_desc-<model>_eyetrack.html   # interactive QC plot
```

The `desc-<model>` entity identifies the pre-trained deepMReye model used (default: `1to6`).

### Gaze time series (TSV columns)

The per-run `_eyetrack.tsv` file contains one row per fMRI volume with the following columns:

| Column | Description |
|--------|-------------|
| `timestamp` | Time in seconds corresponding to each volume |
| `x_coordinate` | Predicted horizontal gaze position (degrees) |
| `y_coordinate` | Predicted vertical gaze position (degrees) |
| `displacement` | Framewise gaze displacement between consecutive volumes (degrees), computed as $\sqrt{\Delta x^2 + \Delta y^2}$ |
| `displacement_outliers` | Binary flag (`0`/`1`) marking displacement outliers (Carling's k method) |
| `x_outliers` | Binary flag for x-coordinate outliers |
| `y_outliers` | Binary flag for y-coordinate outliers |

The gaze coordinates are reported in degrees of visual angle relative to the screen center (`EnvironmentCoordinates: center`), and represent the `cyclopean` (i.e., combined binocular) eye estimate.

### Per-run sidecar JSON

The JSON sidecar for each run contains:

- **`SamplingFrequency`**: Sampling rate in Hz (inherited from the BOLD repetition time)
- **`NbDisplacementOutliers`**, **`NbXOutliers`**, **`NbYOutliers`**: Number of outlier timepoints detected for each metric
- **`XVar`**, **`YVar`**: Variance of x and y gaze position across the run

These metrics give a quick per-run summary of data quality and fixation stability.

### Group-level QC summary

The `group_eyetrack.tsv` file at the dataset root aggregates per-run QC metrics across all subjects:

| Column | Description |
|--------|-------------|
| `subject` | Subject label |
| `filename` | Per-run sidecar JSON filename |
| `NbDisplacementOutliers` | Number of displacement outlier volumes |
| `NbXOutliers` / `NbYOutliers` | Number of x / y outlier volumes |
| `XVar` / `YVar` | Gaze position variance for x / y |

Use this table to identify runs or subjects with unusually high gaze variance or many outlier timepoints, which may indicate poor fixation compliance or noisy data.

### Using bidsmreye outputs in downstream analyses

The gaze position and displacement columns can be used in two main ways:

1. **As confound regressors in your GLM**: Include `x_coordinate`, `y_coordinate`, and/or `displacement` as additional nuisance regressors alongside motion parameters. This helps remove variance related to systematic eye movements.

2. **For quality control and participant exclusion**: Use the outlier columns and the group summary to flag runs with excessive eye movement. For example, you might exclude runs where the number of displacement outliers exceeds a set threshold.

To load the gaze data in Python:

```python
import pandas as pd

gaze = pd.read_csv(
    "derivatives/bidsmreye/sub-01/ses-01/func/"
    "sub-01_ses-01_task-rest_desc-1to6_eyetrack.tsv",
    sep="\t",
)

# Extract columns for use as GLM confound regressors
confounds = gaze[["x_coordinate", "y_coordinate", "displacement"]]
```

!!! tip
    The interactive HTML report (`_eyetrack.html`) generated for each run provides a quick visual check of the gaze traces and outlier detection. Open it in your browser to inspect individual runs before proceeding with group analysis.

---

## Common Issues with fMRIPrep and MRIQC

??? failure "fMRIPrep stops with a memory error"
    - **Problem**: fMRIPrep is killed, hangs, or reports `cannot allocate memory`.
    - **Find the limit**: compare `--mem-mb` with the memory Docker may use (Docker Desktop, **Settings > Resources**) and with the RAM of your computer.
    - **Docker has less memory than `--mem-mb`**: give Docker more memory, or lower `--mem-mb` to what Docker has.
    - **The computer itself runs out**: lower `--n-cpus`, so that fewer processes run at once, and `--mem-mb`, or add `--low-mem`.
    - See [Allocating resources to fMRIPrep](#2-running-fmriprep) for how to choose these values.

??? failure "Docker File Permissions Error"
    - **Problem**: fMRIPrep cannot access input or output directories due to file permissions.
    - **Solution**: Ensure that Docker has read and write permissions to the directories being mounted. Adjust permissions using:
      ```sh
      chmod -R 755 /path/to/BIDS /path/to/derivatives
      ```
    - **Tip**: On Windows, ensure that **Shared Drives** are enabled in Docker Desktop settings.

??? failure "Missing Fields in JSON Files"
    - **Problem**: fMRIPrep fails due to missing `SliceTiming` or `PhaseEncodingDirection` fields in the JSON sidecar files.
    - **Solution**: Verify that all required metadata fields are present using the [BIDS Validator](https://bids-standard.github.io/bids-validator/). For guidance on JSON sidecar fields, see the [BIDS Specification](https://bids-specification.readthedocs.io/en/stable/).
    - **Tip**: If using custom acquisition parameters, manually edit JSON files to include the missing fields.

    For older Philips (MR8) data, see [Missing fields in JSON files](../fmri-mr8.md#missing-fields-in-json-files).

??? failure "RuntimeError: Fieldmap Issues"
    - **Problem**: fMRIPrep throws a `RuntimeError` related to fieldmaps, such as missing or improperly specified fieldmaps.
    - **Solution**: Ensure that fieldmaps are correctly specified in your BIDS dataset according to the [BIDS Fieldmap documentation](https://bids-specification.readthedocs.io/en/stable/modality-specific-files/magnetic-resonance-imaging-data.html#fieldmap-data).
    - **Tip**: If your study does not require fieldmap correction, you can skip this step by specifying `--ignore fieldmaps` in your fMRIPrep command.

??? failure "MRIQC: NaN values in JSON files"
    - **Problem**: MRIQC versions before 24.0.2 could write `NaN` into their JSON output, which is not valid JSON and breaks tools that read it.
    - **Solution**: use a current image (`nipreps/mriqc:latest`). For output made with an older version, see [this post](https://groups.google.com/g/mriqc-users/c/0v170KRJoKk), [this GitHub issue](https://github.com/nipreps/mriqc/issues/1089) and [this NeuroStars thread](https://neurostars.org/t/node-error-on-mriqc-wf-dwimriqc-computeiqms-datasink/29188).

??? failure "Slow Processing: fMRIPrep Takes Too Long"
    - **Problem**: fMRIPrep runs slowly, taking an excessively long time for each subject.
    - **Solution**: Use a **faster SSD** for the `--work-dir` to improve read/write speeds and reduce processing time. Also, ensure `--n-cpus` is set to the majority of available cores, but not all, to avoid system slowdowns.
    - **Tip**: Consider running fMRIPrep on a [**high-performance computing (HPC)** cluster](fmri-hpc.md) if available.

??? failure "Missing or Corrupted Output Files"
    - **Problem**: After running fMRIPrep or MRIQC, certain output files (e.g., `sub-xx.html` reports) are missing or corrupted.
    - **Solution**: Check for errors in the log files generated during the run. Often, disk space issues or interruptions during processing can cause missing files. Re-run the affected subjects with sufficient disk space.
    - **Tip**: Use a dedicated work directory and ensure it has at least **100 GB** of free space to accommodate intermediate files.

??? failure "MRIQC: No Group Report Generated"
    - **Problem**: Group-level analysis in MRIQC does not produce a report.
    - **Solution**: Ensure that MRIQC was run in **group mode** using the correct `group` argument. Check if all individual reports are present in the output directory before running the group-level command.
    - **Tip**: Verify that the `derivatives/fmriprep-mriqc` directory has read and write access for Docker.

??? failure "fMRIPrep output: empty surf files"
    - **Problem**: Some files in `freesurfer/sub-xx/surf` are empty (0 KB), namely:  

        - `*h.fsaverage.sphere.reg`
        - `*h.pial`
        - `*h.white.H`
        - `*h.white.K`

        These files are supposed to be symbolic links pointing to other outputs in the folder. A 0 KB size indicates that the link is broken. This often happens if preprocessing was done on Windows, since Windows does not fully preserve these link-type files.

        Even if the symbolic link is broken, the files to which the links originally pointed are likely still present in your `surf/` folder, so you **do not need to re-run** `recon-all` or `fmriprep`. 

    - **Solution**: If you need any of these files, you can either use the corresponding “original” file directly, or recreate the symbolic link (or a duplicate file) so external tools can see it under the expected filename. Below are the relevant file mappings:
  
        | Broken (link) file            | Original (target) file         |
        |-------------------------------|--------------------------------|
        | `*h.fsaverage.sphere.reg`     | `*h.sphere.reg`                |
        | `*h.pial`                     | `*h.pial.T1`                   |
        | `*h.white.K`                  | `*h.white.preaparc.K`          |
        | `*h.white.H`                  | `*h.white.preaparc.H`          |

        For instance, if you need `lh.pial` and it’s empty, you can create it by copying `lh.pial.T1` with the following command:

        ```bash
        cp lh.pial.T1 lh.pial
        ```

        To **fix these links automatically** across multiple subjects (on Windows, use the WSL terminal, **not** in the native PowerShell / Windows terminal)):
          
          1. Set your `FREESURFER_PATH` (the folder containing your pre-existing `recon-all` or output): 
            ```bash
            export FREESURFER_PATH=/path/to/BIDS/derivatives/fmriprep/sourcedata/freesurfer
            ```
          2. Copy and paste the script below into an empty file and save it as **`fix_surf_files.sh`**.  
          3. Open a terminal and navigate to the folder where you saved the file (e.g., `cd ~/Documents`).
          4. Make the script executable: `chmod +x fix_surf_files.sh`
          5. Run the script: `./fix_surf_files.sh`
        
        Here is the full script:

        ```{.bash linenums="1"}
        #!/bin/bash

        # ==============================================================================
        # Fix Broken Files in FreeSurfer Directories
        #
        # This script checks for specific broken or empty files in a FreeSurfer directory.
        # If a broken file is found, it creates a symbolic link to its corresponding
        # original file.
        #
        # Usage:
        #   ./fix_surf_files.sh         # Process all subjects in $FREESURFER_PATH
        #   ./fix_surf_files.sh sub-01  # Process only the given subject(s)
        #
        # Requirements:
        #   - The environment variable $FREESURFER_PATH must be set and point to the 
        #     directory containing the subject folders.
        #   - FreeSurfer outputs must exist for the fix to work.
        # ==============================================================================

        # Check if FREESURFER_PATH is set
        if [[ -z "$FREESURFER_PATH" ]]; then
            echo "❌ Error: FREESURFER_PATH is not set. Please export FREESURFER_PATH first."
            exit 1
        fi

        # If no subject is provided, process all subjects in the FreeSurfer directory
        if [[ $# -eq 0 ]]; then
            SUBJS=($(ls "$FREESURFER_PATH"))  # Get all subjects in the directory
        else
            SUBJS=("$@")  # Use provided subjects
        fi

        # Define file mappings: (broken file → target file)
        declare -A FILE_MAP=(
            ["lh.fsaverage.sphere.reg"]="lh.sphere.reg"
            ["rh.fsaverage.sphere.reg"]="rh.sphere.reg"
            ["lh.pial"]="lh.pial.T1"
            ["rh.pial"]="rh.pial.T1"
            ["lh.white.K"]="lh.white.preaparc.K"
            ["rh.white.K"]="rh.white.preaparc.K"
            ["lh.white.H"]="lh.white.preaparc.H"
            ["rh.white.H"]="rh.white.preaparc.H"
        )

        # Loop over subjects
        for SUBJ in "${SUBJS[@]}"; do
            SURF_PATH="${FREESURFER_PATH}/${SUBJ}/surf"

            # Check if the subject directory exists
            if [[ ! -d "$SURF_PATH" ]]; then
                echo "⚠️ Warning: Subject directory not found for $SUBJ. Skipping..."
                continue
            fi

            # Loop over each broken file type
            for BROKEN_FILE in "${!FILE_MAP[@]}"; do
                TARGET_FILE="${FILE_MAP[$BROKEN_FILE]}"
                BROKEN_PATH="${SURF_PATH}/${BROKEN_FILE}"
                TARGET_PATH="${SURF_PATH}/${TARGET_FILE}"

                # Check if the broken file exists and is empty
                if [[ -e "$BROKEN_PATH" && ! -s "$BROKEN_PATH" ]]; then
                    echo "🛠 Fixing $BROKEN_FILE for $SUBJ..."
                    
                    # Check if the corresponding target file exists before creating the link
                    if [[ -e "$TARGET_PATH" ]]; then
                        ln -sf "$TARGET_PATH" "$BROKEN_PATH"
                        echo "✔ Created symbolic link: $BROKEN_FILE → $TARGET_FILE"
                    else
                        echo "⚠️ Warning: $TARGET_FILE not found for $SUBJ. Cannot create link."
                    fi
                else
                    echo "✅ $BROKEN_FILE for $SUBJ is fine. No action needed."
                fi
            done

        done

        echo "✅ Done."

        ```

---

With these quality checks complete, you're ready to proceed to the **General Linear Model (GLM) analysis**. See the next guide for instructions on setting up your GLM. [--> Go to GLM](./fmri-glm.md)
