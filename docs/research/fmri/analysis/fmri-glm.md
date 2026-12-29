# GLM in SPM - GUI

<div class="timeline" markdown>

1. [Set up your environment](fmri-setup-env.md)
2. [BIDS conversion](fmri-bids-conversion.md)
3. [Pre-processing and quality assessment](fmri-prepocessing-qa.md)
4. **GLM in SPM** *4a. GUI*
5. [Regions of interest](fmri-rois.md)
6. [Multivariate analysis](fmri-mvpa-python.md)

</div>

!!! abstract "On this page"
    - **You need:** the fMRIPrep output of your BIDS dataset, and MATLAB with SPM.
    - **You get:** a first-level GLM fitted in the SPM GUI, with beta images and contrast maps for each participant, and a second-level analysis across the group.
    - **Skip this page** if you already know SPM: [GLM in SPM - scripting](fmri-glm-script.md) runs the same steps from a script.

Your goal now is to model the BOLD activity with a General Linear Model (GLM), in order to obtain the beta values on which to apply further analyses.

You should start here if you are not yet familiar with SPM and what it does. Before scripting your analysis pipeline, take your time to understand the different steps taken by SPM and what they do. Once you're confident with it, move ahead and write your analysis in code (see [GLM in SPM - scripting](./fmri-glm-script.md)).

In this section, we will use the [Statistical Parametric Mapping](https://www.fil.ion.ucl.ac.uk/spm/) (SPM) package to construct the GLM. Here’s an overview of the steps:

1. **Data Preparation**: Get your files ready for SPM.
2. **Design Matrix Setup**: Define the model for your analysis.
3. **Model Estimation & Results**: Estimate your model and analyze contrasts.
4. **Second-Level (Group) Analysis**: Test for effects at the group level.

This page will accompany you through the steps and can be used as a guide to the input and output of each function of SPM. It is not a complete tutorial on SPM, however, and there are more extensive resources out there. It can be a good idea to cover the tutorials from [Andy Jahn](https://andysbrainbook.readthedocs.io/en/latest/index.html), for instance, as they go in depth into SPM and how it works.

---

## Step 1: Data Preparation

Before running the GLM, we need to make sure the data is compatible with SPM. There are two steps that need to be taken to bring your `.nii` files from fMRIPrep output to SPM input:

1. **gunzipping** (de-compressing `.nii.gz` files, which SPM can't handle natively)
2. **smoothing** (mostly for localizer runs).

The suggested way of proceeding is to create a [`temp/temp_spm` folder](#before-glm-after-preprocessing) in your project folder where to store a `gunzipped` output folder and a `smoothed` output folder.

### Decompressing NIfTI Files

SPM cannot process `.nii.gz` files directly, so we first need to decompress them:

<div class="steps-list" markdown>

1. Create a directory for pre-processed files:

    ```bash
    mkdir -p temp/temp_spm
    ```

2. Decompress the files using `gunzip` in the terminal:

    ```bash
    gunzip path/to/your/files/*.nii.gz
    ```

    - Store the decompressed files in a subdirectory called `gunzipped` inside `temp/temp_spm`.

</div>

!!! tip "Decompress with a right-click!"
    Most Operating Systems will let you decompress the `nii.gz` files directly from the File Explorer. Right click on the files you want to decompress, and extract them like you would do with a compressed folder.

### Smoothing functional data

Smoothing increases the signal-to-noise ratio for univariate analyses, such as localiser contrasts and group maps. Do not smooth the runs you will use for MVPA or RSA: it blurs the fine-grained patterns these analyses read (see [What you need before you start](fmri-mvpa-python.md#what-you-need-before-you-start)). Follow these steps:

<div class="steps-list" markdown>

1. Launch the SPM GUI with the command:

    ```matlab
    spm fmri
    ```

2. In the GUI, click on `Smooth`.
3. Select the decompressed `.nii` files.
4. Set the **FWHM** (Full Width at Half Maximum) to `[4 4 4]` or `[6 6 6]` for moderate smoothing.
5. Save the smoothed output in `temp/temp_spm/smoothed`.

</div>

!!! tip "Automated Preprocessing"
    You can integrate the decompression and smoothing steps into a script to streamline your workflow, avoiding manual steps (see the [fMRI workflow example](fmri-andrea-workflow.md) for an example).

---

## Step 2: Design Matrix Setup

To run a GLM, you need to create a design matrix that links the timing of experimental conditions to the observed BOLD response. The design matrix is specified in SPM’s `Specify 1st level` interface. While this can be done manually for simpler designs, for complex designs with many conditions, it’s more efficient to use externally generated **onset time** and **confounds** files.

!!! note "BIDS-Compliant Naming"
    Ensure the files are saved with names that include:

    - `sub-xx`: subject identifier.
    - `task-<task>`: task name.
    - `run-x`: run identifier.
    - `confoundsspm` or `eventsspm` for confounds and timings, respectively.

### Creating onset files

For complex designs, you should create one onset file per run per subject, containing information about event *types*, *onsets*, and *durations*. The `eventsBIDS2SPM` function can help convert BIDS-formatted event files into the onset files that SPM requires.

1. Use the `eventsBIDS2SPM` function to convert event files.
2. Store the onset files in the following structure:
    - `BIDS/sub-xx/func/sub-xx_task-<task>_run-x_eventsspm.mat`.

    ```bash
    BIDS/
    ├── sub-01/
    │   └── func/
    │       ├── sub-01_task-exp_run-1_eventsspm.mat
    │       └── sub-01_task-exp_run-2_eventsspm.mat
    ```

The code of `eventsBIDS2SPM` is on [GLM in SPM - scripting](fmri-glm-script.md#6-full-code-example), in the box `eventsBIDS2SPM.m`.

### Creating confounds files

Head motion and other confound regressors from fMRIPrep need to be formatted to be compatible with SPM. The `fMRIprepConfounds2SPM` function can convert these files into the format required by SPM.

1. Use the `fMRIprepConfounds2SPM` function to convert confounds from fMRIPrep.
2. Store the confounds files in the BIDS structure with SPM-compatible names:
    - `BIDS/sub-xx/func/sub-xx_task-<task>_run-x_confoundsspm.mat`.

The code of `fMRIprepConfounds2SPM` is on [GLM in SPM - scripting](fmri-glm-script.md#6-full-code-example), in the box `fMRIprepConfounds2SPM.m`.

### Using the Functions in a Script

Both `eventsBIDS2SPM` and `fMRIprepConfounds2SPM` are MATLAB functions that can be integrated into scripts for batch processing in SPM. This allows you to automate the import of timing and confounds data or save them into SPM-compatible files for later use.

=== "Directly Load Data into SPM"

    You can use these functions within a MATLAB script to load onset times and confounds directly into an SPM batch job. This is useful when you want to process multiple subjects and runs in one go:

    ```matlab  linenums="1"
    % Example script to use eventsBIDS2SPM and fMRIprepConfounds2SPM in batch jobs
    subject_id = 'sub-01';
    task_id = 'task-exp';
    run_id = 'run-01';

    % Paths to the BIDS event and confound files
    tsv_file = fullfile('BIDS', subject_id, 'func', [subject_id '_' task_id '_' run_id '_events.tsv']);
    json_file = fullfile('BIDS', 'derivatives', 'fmriprep', subject_id, 'func', [subject_id '_' task_id '_' run_id '_desc-confounds_timeseries.json']);
    confound_tsv = fullfile('BIDS', 'derivatives', 'fmriprep', subject_id, 'func', [subject_id '_' task_id '_' run_id '_desc-confounds_timeseries.tsv']);

    % Convert event files to SPM-compatible format
    onset_data = eventsBIDS2SPM(tsv_file);

    % Convert confound files to SPM-compatible format with a chosen pipeline
    pipeline = {'HMP-6', 'GS-1'}; % Example: 6 head motion parameters + 1 global signal
    confound_data = fMRIprepConfounds2SPM(json_file, confound_tsv, pipeline);

    % Pass the resulting onset and confound data directly into SPM batch processing
    matlabbatch{1}.spm.stats.fmri_spec.sess.multi = {onset_data};
    matlabbatch{1}.spm.stats.fmri_spec.sess.multi_reg = {confound_data};

    % Run the SPM batch
    spm_jobman('run', matlabbatch);
    ```

    This script converts the timing and confounds information, then immediately feeds them into an SPM batch, making it suitable for automated batch jobs over multiple runs or subject.

=== "Save SPM-Compatible Files"

    If you want to save the converted files for later use, you can use the functions to write them into files with BIDS-compliant names. This is helpful if you need to inspect the files or share them with collaborators before running the GLM analysis:

    ```matlab  linenums="1"
    % Example script to convert and save files in SPM-compatible format
    subject_id = 'sub-01';
    task_id = 'task-exp';
    run_id = 'run-01';

    % Paths to the BIDS event and confound files
    tsv_file = fullfile('BIDS', subject_id, 'func', [subject_id '_' task_id '_' run_id '_events.tsv']);
    json_file = fullfile('BIDS', 'derivatives', 'fmriprep', subject_id, 'func', [subject_id '_' task_id '_' run_id '_desc-confounds_timeseries.json']);
    confound_tsv = fullfile('BIDS', 'derivatives', 'fmriprep', subject_id, 'func', [subject_id '_' task_id '_' run_id '_desc-confounds_timeseries.tsv']);

    % Specify output paths
    onset_save_path = fullfile('BIDS', subject_id, 'func', [subject_id '_' task_id '_' run_id '_eventsspm.mat']);
    confound_save_path = fullfile('BIDS', subject_id, 'func', [subject_id '_' task_id '_' run_id '_confoundsspm.mat']);

    % Convert and save onset data
    onset_data = eventsBIDS2SPM(tsv_file);
    save(onset_save_path, 'onset_data');

    % Convert and save confound data with a chosen pipeline
    pipeline = {'HMP-6', 'GS-1'}; % Example: 6 head motion parameters + 1 global signal
    confound_data = fMRIprepConfounds2SPM(json_file, confound_tsv, pipeline);
    save(confound_save_path, 'confound_data');

    % Now the onset and confound files can be loaded into SPM as needed.
    ```

    This script allows you to convert the timing and confound data and save them to files with clear, BIDS-compliant names. These files can later be imported into SPM using the GUI or through further scripting.

!!! tip "Automating Batch Processing"
    By integrating these functions into a script, you can automate the entire process of setting up the design matrix for multiple subjects and runs. This approach is particularly useful for large datasets, allowing you to focus on refining the analysis rather than manual data preparation.

### Specifying the 1st-Level Model in SPM

Once you have your onset times and confound regressors files ready, you can set up the design matrix:

???+ steps "Open SPM"
    Launch the SPM GUI with `spm fmri`

???+ steps "Specify 1st-Level"
    Go to `Specify 1st Level` in the SPM menu.

???+ steps "Set Parameters"
    - **Units for design**: Set to `seconds`.
    - **Interscan interval (TR)**: Use your fMRI acquisition’s TR value.
    - **Microtime resolution** and **microtime onset**: leave the SPM defaults (16 and 8). fMRIPrep corrects slice timing to the middle of each volume, so the onset must be half the resolution, and the defaults are. If you set the resolution to the number of slices (for example 64), set the onset to half of it (32).

???+ steps "Input Onset Files"
    - Use the *multiple conditions* option to input onset time files (e.g., `sub-01_task-exp_run-01_eventsspm.mat`).

???+ steps "Include Confound Regressors"
    - Select the confound regressors from the confound files (e.g., `sub-01_task-exp_run-01_confoundsspm.mat`).

### Reviewing the Design Matrix

After specifying the design matrix:

1. **Click `Review`**: This will open a visualization of the design matrix.
2. **Check for the following**:
    - Clear separation between conditions.
    - Proper alignment of conditions with the expected timing.
    - Inclusion of nuisance regressors (e.g., head motion).

!!! tip "What to Look For"
    - **Boxcar Patterns**: Ensure that the regressors follow the expected patterns based on your design.
    - **Orthogonality**: Verify that the conditions are not overly correlated, as this can impact the model’s stability.

### Saving the Design Matrix

After specifying your model (before or after estimation), you can save the design matrix visualisation for your records:

<div class="steps-list" markdown>

1. In the SPM Graphics window, the design matrix is displayed after specification.
2. **Right-click** on the design matrix figure and select **Save as Image** (or **Print to File**).
3. Choose a format (PNG or EPS for publication quality) and save to your GLM output directory.

</div>

Alternatively, you can save it programmatically:

```matlab
% After running spm_spm, the design matrix is in SPM.xX.X
load('SPM.mat');
figure; imagesc(SPM.xX.X); colormap('gray');
title('Design Matrix');
ylabel('Scans'); xlabel('Regressors');
saveas(gcf, 'design_matrix.png');
```

!!! tip
    Always save a copy of the design matrix. It is essential for verifying that conditions and confounds are correctly modelled, and reviewers may request it.

---

## Step 3: Model Estimation & Results

With your design matrix ready, you can estimate the model and define contrasts to test your hypotheses. This step will produce the beta values and residuals necessary for further analysis.

### Estimating the Model

1. **Review the Design Matrix**: Before estimation, ensure the design matrix looks correct by clicking `Review`.
2. **Estimate the Model**: Select `Estimate` in the GUI and choose the `SPM.mat` file.
    - Set `write residuals` to `yes` to save residual images.
    - Click `Run` to initiate the model estimation.

    - This process will generate beta images (one per regressor) and residual variance estimates.

!!! tip "Why Save Residuals?"
    Saving residuals can help diagnose issues with model fit by checking for any systematic patterns in the residual images.

### Verifying the order of regressors

It’s crucial to confirm the order of regressors in the design matrix before specifying contrasts to ensure that your weights align correctly with the conditions. Here’s how to verify this using both the SPM GUI and by inspecting the `SPM.mat` file directly.

=== "Option 1: Checking regressor order using the SPM GUI"

    1. **Review the Design Matrix**:
    
        - Open SPM and select `Review` > `SPM.mat`.
        - This opens the design matrix in a new window.
        - In the design matrix window, each column represents a different regressor (condition or nuisance variable).

    2. **Interpret the Design Matrix**:
    
        - Hover over each column to see the name and description of the regressor.
        - Typically, the first set of columns corresponds to your experimental conditions (e.g., `Faces`, `Objects`), followed by any nuisance regressors (e.g., motion parameters).
        - Make a note of the order so that you can set your contrast weights accurately.

    !!! tip "Use the design matrix visualization"
        The design matrix visualization provides a graphical representation of each regressor. Patterns in the design matrix (e.g., boxcar shapes for task conditions) can help you verify the expected structure.

=== "Option 2: Inspecting the `SPM.mat` File Directly"

    1. **Load the `SPM.mat` File in MATLAB**:
    
        In the MATLAB command window, navigate to the folder containing your `SPM.mat` file:
         ```matlab
         cd('/path/to/your/SPM_results_folder');
         load('SPM.mat');
         ```
        This loads the `SPM` structure into your workspace.

    2. **Explore the Regressors**:
    
        To see the names of the regressors, type:
         ```matlab
         SPM.xX.name
         ```
        This command will display a list of the regressor names in the order they appear in the design matrix.

    3. **Interpret the Output**:
    
        The output will look something like this:
         ```text
         'Sn(1) condition1*bf(1)'
         'Sn(1) condition2*bf(1)'
         'Sn(1) condition3*bf(1)'
         'Sn(1) motion_x'
         'Sn(1) motion_y'
         ```
        Each string corresponds to a regressor:
        
          - `Sn(1)`: Refers to session 1 (the run number).
          - `condition1*bf(1)`: Represents a condition convolved with the basis function (e.g., `Faces`).
          - `motion_x`, `motion_y`, etc.: These are motion parameters as nuisance regressors.

    4. **Align the Contrast Weights**:
    
        Based on this order, you can now set your contrast weights correctly. For instance, if `condition1` is the first regressor and `condition2` is the second, a contrast comparing them would be:
         ```text
         [1 -1 0 0 0 ...]
         ```

    !!! example "Checking Regressors in a Script"
        If you are scripting the process, you can automate this check by including:
        ```matlab
        % Load the design matrix and display regressor names
        load('SPM.mat');
        disp(SPM.xX.name);
        ```
        This will print the regressor names directly in the MATLAB command window, helping you confirm the correct order before specifying your contrasts.

!!! question "Why checking regressor order matters?"

    - **Ensures Correct Contrast Specification**: Mismatched contrasts can lead to incorrect interpretations of your data, as they might test unintended comparisons.
    - **Simplifies Troubleshooting**: If the results look unexpected, double-checking the regressor order is one of the first steps to identify potential issues in the GLM setup.
    - **Consistency Across Sessions**: If you’re analysing multiple runs or sessions, verifying regressor order ensures consistency across sessions, which is crucial for second-level analyses.

### Defining and Evaluating Contrasts

Contrasts allow you to test specific hypotheses about the brain's response to different conditions, such as comparing activations between different task conditions or testing against a baseline.

1. **Define New Contrasts**:
    - Go to `Results` > `Define New Contrast`.
    - Enter a name for the contrast (e.g., `Condition1 > Condition2`).
    - Specify the weights for each condition based on the order of the regressors (e.g., `[1 -1]`).

2. **Evaluate the Contrasts**:
    - After defining contrasts, set the desired threshold (e.g., `p < 0.001`) and click `Run` to see the results.
    - Review the statistical maps for significant clusters or activations.

!!! example "Example contrast"
    For a comparison between two conditions (e.g., `Faces` vs. `Objects`), use:
    ```text
    [1 -1]
    ```
    This weights `Faces` positively and `Objects` negatively, highlighting brain regions more active during the `Faces` condition.

### Visualizing and Saving Results

???+ steps "Viewing Results"
    Use the SPM results viewer to explore significant clusters.

???+ steps "Save the Statistical Maps"
    - Save thresholded activation maps as `.nii` files using the `Save` button in the results window.

???+ steps "Generate Figures"
    - Use the `Render` or `Surface` options to create visual summaries of your findings.
    - Save these figures for inclusion in reports or presentations.

!!! tip "Exporting Images"
    To include figures in publications or reports:

    - Use `Export` in SPM to save figures as high-resolution images.
    - For 3D brain renderings, adjust the orientation and threshold for a clear presentation.

### Visualizing Activations on Volume or Surface

To overlay activations on a subject's anatomy:

<div class="steps-list" markdown>

1. Click **Display** -> **overlays...** in the SPM GUI.
2. Select **sections** for volume plotting or **render** for surface plotting.
3. Choose the subject's anatomical image from `BIDS/derivatives/fmriprep/sub-xx/anat`:
    - For volume plots, select the `.nii` file corresponding to the same space as your GLM (usually MNI).
    - For surface plots, select the pial or inflated brain image.

</div>

!!! warning
    SPM cannot read `.nii.gz` files directly, so you must decompress them into `.nii` files. This can be done with any decompression tool by right-clicking on the file in your file explorer. Once decompressed, use the SPM GUI to select the `.nii` file.

---

<!-- __PLACEHOLDER__: Add screenshots of key SPM GUI steps: (1) the "Specify 1st Level" interface with fields filled in, (2) the design matrix visualisation after specification, (3) the contrast definition dialog. -->
<!-- __PLACEHOLDER__: Add a screenshot of the SPM Results interface showing how to set statistical thresholds (p-value, cluster extent) and view activation maps. -->

## Step 4: Second-Level (Group) Analysis

After running first-level GLMs for each subject, the next step is to test for effects at the **group level**. This is done by feeding the first-level contrast images (e.g., `con_0001.nii`) into a second-level model.

### When to use second-level analysis

- To test whether an effect observed in individual subjects is **consistent across the group**
- To perform group comparisons (e.g., patients vs. controls)
- To report results in publications (most fMRI papers require group-level statistics)

!!! note
    For multivariate analyses (MVPA, RSA), group statistics are typically handled differently — see the MVPA pages ([Python](fmri-mvpa-python.md), [MATLAB](fmri-mvpa.md)). Second-level GLM is primarily for **univariate** analyses.

### Setting up a second-level model in SPM

The most common second-level designs are:

=== "One-Sample t-Test"

    Tests whether a contrast is significantly different from zero across subjects (e.g., "Is there significant activation for faces > objects across the group?").

    **GUI procedure:**

    <div class="steps-list" markdown>

    1. Open SPM and click **Specify 2nd-level**.
    2. Set the **Directory** to your group-level output folder (e.g., `derivatives/fmriprep-spm/GLM/group/task-exp/`).
    3. Select **One-sample t-test** as the design.
    4. Under **Scans**, select the first-level contrast images from all subjects:
        - e.g., `derivatives/fmriprep-spm/GLM/sub-01/task-exp/con_0001.nii`, `derivatives/fmriprep-spm/GLM/sub-02/task-exp/con_0001.nii`, etc.
    5. Optionally add covariates (e.g., age, performance scores).
    6. Click **Run** (the green play button).

    </div>

    **Scripted version:**

    ```matlab
    % Second-level one-sample t-test
    matlabbatch{1}.spm.stats.factorial_design.dir = {'derivatives/fmriprep-spm/GLM/group/task-exp/'};

    % Collect contrast images from all subjects
    subjects = dir('derivatives/fmriprep-spm/GLM/sub-*/task-exp/con_0001.nii');
    scans = cellfun(@(p,f) fullfile(p,f), {subjects.folder}, {subjects.name}, 'UniformOutput', false);
    matlabbatch{1}.spm.stats.factorial_design.des.t1.scans = scans';

    % Estimate
    matlabbatch{2}.spm.stats.fmri_est.spmmat = {'derivatives/fmriprep-spm/GLM/group/task-exp/SPM.mat'};
    matlabbatch{2}.spm.stats.fmri_est.write_residuals = 0;
    matlabbatch{2}.spm.stats.fmri_est.method.Classical = 1;

    % Run
    spm_jobman('run', matlabbatch);
    ```

### Defining group-level contrasts

After estimating the second-level model:

<div class="steps-list" markdown>

1. Click **Results** in the SPM GUI.
2. Select the group-level `SPM.mat`.
3. Define contrasts:
    - For a **one-sample t-test**, a single contrast `[1]` tests for positive activation, `[-1]` for deactivation.

</div>

### Interpreting and reporting results

When viewing results:

<div class="steps-list" markdown>

1. Set the **significance threshold** (commonly p < 0.001 uncorrected at voxel level, or p < 0.05 FWE-corrected).
2. Set a **cluster extent threshold** (e.g., k = 10 voxels) to filter out small, isolated activations.
3. SPM will display:
    - A **glass brain** showing suprathreshold clusters
    - A **table of results** with peak MNI coordinates, cluster sizes, t-values, and p-values

</div>

!!! tip "Reporting conventions"
    When reporting group results in a publication, include:

    - The statistical threshold used (voxel-level and cluster-level)
    - Whether correction is FWE, FDR, or uncorrected
    - Peak MNI coordinates, t/z-values, and cluster extent for each significant cluster
    - The number of subjects included in the analysis

---

## Directory Structure Reference

Below are example directory trees showing file organisation before and after running the first-level GLM.

### Before GLM (after preprocessing)

<div class="file-tree" markdown>

- `Project_Name/`
    - `BIDS/`
        - `sub-01/func/`
            - `sub-01_task-exp_run-1_events.tsv`
            - `sub-01_task-exp_run-1_eventsspm.mat` onset file (from `eventsBIDS2SPM`)
            - `sub-01_task-exp_run-2_events.tsv`
            - `sub-01_task-exp_run-2_eventsspm.mat`
        - `derivatives/fmriprep/sub-01/`
            - `anat/`
                - `sub-01_space-MNI_desc-preproc_T1w.nii.gz`
            - `func/`
                - `sub-01_task-exp_run-1_space-MNI_desc-preproc_bold.nii.gz`
                - `sub-01_task-exp_run-1_desc-confounds_timeseries.tsv`
                - `sub-01_task-exp_run-2_space-MNI_desc-preproc_bold.nii.gz`
                - `sub-01_task-exp_run-2_desc-confounds_timeseries.tsv`
    - `temp/temp_spm/`
        - `gunzipped/sub-01/func/`
            - `sub-01_task-exp_run-1_space-MNI_desc-preproc_bold.nii`
            - `sub-01_task-exp_run-2_space-MNI_desc-preproc_bold.nii`
        - `smoothed/sub-01/func/`
            - `ssub-01_task-exp_run-1_space-MNI_desc-preproc_bold.nii`
            - `ssub-01_task-exp_run-2_space-MNI_desc-preproc_bold.nii`

</div>

### After GLM estimation

<div class="file-tree" markdown>

- `BIDS/derivatives/fmriprep-spm/GLM/sub-01/task-exp/`
    - `SPM.mat` model specification and results
    - `beta_0001.nii` beta image for regressor 1
    - `beta_0002.nii` beta image for regressor 2
    - `...`
    - `con_0001.nii` contrast image (e.g., CondA > CondB)
    - `spmT_0001.nii` t-statistic map for contrast 1
    - `mask.nii` analysis mask
    - `ResMS.nii` residual mean squares
    - `RPV.nii` resels per voxel (for RFT corrections)

</div>

---

## Visualising Results with Python

While SPM provides built-in visualisation tools, Python offers more flexibility for creating publication-quality figures.

### Glass brain and slice plots with nilearn

```python
from nilearn import plotting

# Glass brain plot of a statistical map
plotting.plot_glass_brain(
    'path/to/spmT_0001.nii',
    threshold=3.0,
    title='Group activation (t > 3.0)',
    display_mode='lyrz'
)
plotting.show()
```

### Surface plots with nilearn

Nilearn's [`plot_surf_stat_map`](https://nilearn.github.io/stable/modules/generated/nilearn.plotting.plot_surf_stat_map.html) is the recommended way to create surface visualisations. Using the **plotly** engine gives interactive plots and is significantly faster:

```python
from nilearn import plotting, surface, datasets

# Fetch fsaverage surface mesh
fsaverage = datasets.fetch_surf_fsaverage()

# Plot a statistical map on the inflated surface
plotting.plot_surf_stat_map(
    fsaverage.infl_left,
    stat_map=stat_map_lh,       # surface stat map (e.g., from nilearn GLM)
    hemi='left',
    view='lateral',
    threshold=3.0,
    colorbar=True,
    cmap='cold_hot',
    engine='plotly'             # interactive and faster than matplotlib
)
```

!!! tip
    Set `engine='plotly'` for interactive rotation and zooming in notebooks. Use `engine='matplotlib'` when you need a static image for a publication figure.

An alternative for more customised multi-panel surface figures is [surfplot](https://surfplot.readthedocs.io/), which provides finer control over layout and layering.

### FreeSurfer surface geometries

fMRIPrep (via FreeSurfer's `recon-all`) produces several surface reconstructions for each hemisphere:

| Surface | Description |
|---------|-------------|
| **pial** | The outer cortical surface (grey matter / CSF boundary). |
| **white** | The inner cortical surface (grey / white matter boundary). |
| **inflated** | The cortex "inflated" so that sulci are visible — useful for visualisation. |
| **sphere** | The cortex mapped onto a sphere — used for inter-subject alignment (e.g., fsaverage registration). |

fMRIPrep can output BOLD data projected onto fsaverage or individual surfaces (in GIFTI `.gii` format), which can then be used for surface-based group analysis. For cross-space transformations (e.g., MNI volume to fsaverage surface), see [neuromaps](https://netneurolab.github.io/neuromaps/).

For more details:

- [nilearn plotting gallery](https://nilearn.github.io/stable/auto_examples/index.html#plotting)
- [surfplot documentation](https://surfplot.readthedocs.io/)
- [FreeSurfer documentation](https://surfer.nmr.mgh.harvard.edu/fswiki)

---

## Where next?

<div class="grid cards" markdown>

- :material-script-text-outline: **Script the same analysis**

    ---

    [GLM in SPM - scripting](fmri-glm-script.md)

- :material-brain: **Define regions of interest**

    ---

    [Regions of interest](fmri-rois.md)

</div>
