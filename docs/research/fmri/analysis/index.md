# Analysis workflow

This section of the wiki provides a comprehensive guide for analysing fMRI data. Follow the steps below to ensure smooth data processing, from environment setup to advanced multi-variate pattern analysis (MVPA).

If you still need to collect your data from the scanner, see [Getting your data (XNAT)](../fmri-procedure.md#getting-your-data-xnat).

---

## Analysis steps overview

<div class="grid cards" markdown="1">

- :material-format-list-checks: **[fMRI workflow example](fmri-andrea-workflow.md)**  
  An end-to-end guide that ties everything together, providing an example of a full fMRI analysis pipeline. Start here to get a sense of the entire workflow.

- :material-information: **[0. Organise your project folder](fmri-general.md)**  
  The folder structure we use for an fMRI project, and a script that creates it.

- :material-rocket: **[1. Set up your environment](fmri-setup-env.md)**  
  Install essential tools and software like Docker, fMRIPrep, and SPM to prepare your analysis environment.

- :material-database: **[2. BIDS conversion](fmri-bids-conversion.md)**  
  Organize your raw data in the BIDS format for compatibility with neuroimaging tools. Includes step-by-step instructions for converting and validating your dataset.  
  [2b. Pseudonymisation for sharing](fmri-anonymization.md)

- :material-chart-timeline-variant: **[3. Pre-processing and quality assessment](fmri-prepocessing-qa.md)**  
  Perform quality control and preprocess your data using tools like fMRIPrep and MRIQC to ensure it's ready for statistical analysis.  
  [3b. fMRIPrep on the HPC](fmri-hpc.md)

- :material-calculator: **[4. GLM in SPM](fmri-glm.md)**  
  Model brain activity using the General Linear Model (GLM) in SPM. Set up contrasts and extract statistical values. Learn the steps in the GUI, then script them.  
  [4a. GUI](fmri-glm.md) · [4b. Scripting](fmri-glm-script.md)

- :material-brain: **[5. Regions of interest](fmri-rois.md)**  
  Create and analyze regions of interest for targeted brain analysis. ROIs are crucial for advanced analyses like MVPA.  
  [Meta-analysis with NiMARE](fmri-nimare.md)

- :material-brain: **[6. Multivariate analysis](fmri-mvpa-python.md)**  
  Decode complex neural patterns using machine learning methods like SVM. Analyze brain activity across different conditions.  
  [6a. Python](fmri-mvpa-python.md) · [6b. MATLAB](fmri-mvpa.md)

</div>

---

## Additional Resources

- **[BIDS Starter Kit](https://bids-standard.github.io/bids-starter-kit/)**  
  Learn more about the BIDS format and how to structure your datasets.

- **[SPM Documentation](https://www.fil.ion.ucl.ac.uk/spm/doc/)**  
  Dive into SPM resources to get the most out of your GLM analyses.

- **[CoSMoMVPA Documentation](http://www.cosmomvpa.org/documentation.html)**  
  Explore multi-variate pattern analysis techniques with CoSMoMVPA.

### Quick Links to Resources

Here are some helpful links to external resources for fMRI data analysis, tools, and tutorials:

- [Nilearn](https://nilearn.github.io/) for neuroimaging in Python
- [SPM Scripts on GitHub](https://github.com/rordenlab/spmScripts?tab=readme-ov-file)
- [SPM Online Documentation - fMRI Tutorials](https://www.fil.ion.ucl.ac.uk/spm/docs/tutorials/fmri/): A very nice set of tutorials for functional MRI analysis using Statistical Parametric Mapping (SPM).
- [fMRI Prep and Analysis with Andrew Jahn](https://www.youtube.com/@AndrewJahn): A ( _The_) YouTube channel offering tutorials on fMRI preprocessing and analysis, covering various aspects of neuroimaging.
- [SPM Programming Introduction](https://en.wikibooks.org/wiki/SPM/Programming_intro): An introduction to programming with SPM.
- [SPM Manual](https://www.fil.ion.ucl.ac.uk/spm/doc/manual.pdf): The official SPM manual, providing in-depth information on all aspects of SPM, from installation to advanced analysis techniques.
- [Introduction to SPM by Karl Friston](https://www.fil.ion.ucl.ac.uk/spm/doc/intro/): A brief guide to statistical parametric mapping, adapted from K. Friston’s 2003 introductory notes.

### Python Tools for fMRI

While the lab's primary analysis pipeline uses MATLAB and SPM, Python offers powerful complementary tools. Python-specific examples are included in the relevant analysis pages:

- **GLM and results visualisation**: [nilearn](https://nilearn.github.io/) for running GLMs and plotting brain maps — see the [GLM page](fmri-glm.md)
- **ROI extraction**: nilearn's maskers for extracting signal from ROIs — see the [ROIs page](fmri-rois.md)
- **File handling**: [nibabel](https://nipy.org/nibabel/) for loading, manipulating, and saving NIfTI files
- **Surface plots**: nilearn surface plotting (with plotly engine) for interactive and publication-quality visualisations — see the [GLM page](fmri-glm.md)
- **Cross-space transformations**: [neuromaps](https://netneurolab.github.io/neuromaps/) for converting between MNI and fsaverage spaces
