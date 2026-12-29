# Computer set-up

!!! abstract "On this page"
    - **You need**: your KU Leuven account (u-number, or r-number if you are a student) and, for a faculty computer, its hostname (GHUM-…).
    - **You get**: a computer that logs in, reaches the network and the printers, and has the software the lab uses.
    - **Skip this page** if your computer is already set up. The lab's channels and mailing lists are on [Mailing lists and channels](mailing-lists.md).

Please have a look at the [Quick Start ICT Onboarding website](https://ghum.kuleuven.be/EN/icthw/ict-hw-helpdesk) to get up and running with ICT at our faculty (logging in, printing, installing software, and IT security).

In case of (other) ICT-related problems, make sure to check the [FAQ page of PPW Dienst ICT](https://ppw.kuleuven.be/ppw-dict/faq/index.htm).

## Using a computer managed by the university

Faculty issued computers can be recognized by their name starting with GHUM. To set you up, go through the following:

???+ numlist "Login"
    - You can log in to faculty issued computers with your intranet account.
    - Use your u-number (or r-number in case you are a student) and the password of your e-mail address to do so.

???+ numlist "Internet access"
    - To access [the university's wireless network](https://admin.kuleuven.be/icts/english/services/wifi), look for *campusroam* in the list of available networks. This network offers the broadest access to faculty resources but only accepts u-numbers. When asked to authenticate, enter your u-number followed by *@kuleuven.be* and your intranet password. If you have an r-number, you can connect to the *eduroam* network, but this network does not allow access to PPW faculty file shares or printers.
    - To gain access to the wired network in the PPW-buildings, get your network outlet activated by completing [this form](https://ppw.kuleuven.be/home/ppw-dict/forms/activating-network-outlets) (in case it is not pre-activated).

??? numlist "Administrator access"
    - If you are not already, contact the [dICT service desk](https://ppw.kuleuven.be/ppw-dict) to make you administrator for the computer you are going to work on. You need to provide them the hostname of your pc (GHUM-…) and your u-number.
    - Alternatively, if someone else is already administrator, ask them to add you (Windows control panel > Change account type > Add > Add a new LUNA account).

??? question "Where do I find the hostname of my pc?"
    The hostname is usually printed on a sticker on the computer. If not, go to Start, right click on "This PC", choose properties, and check the "Device name" field.

??? numlist "Multi-factor authentication"
    - To access KU Leuven intranet pages, you will need to log in with [KU Leuven Authenticator](https://admin.kuleuven.be/icts/english/mfa). You can register your device with a smartphone or tablet via the KU Leuven Authenticator App ([read the instructions](https://admin.kuleuven.be/icts/english/mfa/startwithmfa#smartphone)).
    - If you are having issues with MFA, check this [FAQ page](https://admin.kuleuven.be/icts/services/mfa/faq_en).

??? numlist "Downloading software"
    - Before downloading software, make sure you acquired administrator access. You can request administrator rights by double clicking the "Make Me Admin" icon on your Windows, providing ICT with a short reason on why you need this access. Follow the further instructions to get temporary administrator rights on your computer.
    - Software should always be installed in `C:\Workdir\MyApps\`. If software is installed elsewhere, the system will block these programs from running. Please contact the [ICT helpdesk](https://ppw.kuleuven.be/ppw-dict) if a problem occurs.

## Using a Mac (OS X) pc

Mac users can find a manual with an overview of the most frequently asked questions concerning configuration and initial setup of a secure work environment on Mac OS X on [this page](https://ppw.kuleuven.be/ppw-dict/dictservicedesk/mac-osx-configuration). It is advised by dICT to read the page from top to bottom, and it is mandatory to go at least through the chapter on [safety settings](https://ppw.kuleuven.be/ppw-dict/dictservicedesk/mac-osx-configuration#autotoc-item-autotoc-17).

## Installing MATLAB

The installation process differs for students and personnel. Please follow the instructions in the appropriate tab below:

=== "Students"

    1. **Register** on the [MathWorks website](https://nl.mathworks.com/academia/tah-portal/ku-leuven-30919019.html) using your KU Leuven student email address.
    2. After registering, **download** the software directly from the MathWorks website.

=== "Personnel"

    ???+ steps "Choose the appropriate MATLAB license"
        - **Individual License**: Recommended for most users. This license allows you to use MATLAB on multiple computers (up to 2 simultaneously) and includes access to MATLAB desktop software and online services (e.g., MATLAB Online, Add-Ons, and MATLAB online training). This option in suited for individual personnel.

        - **Designated Computer License**: Use this license if MATLAB is to be installed on a computer that is permanently offline or where users cannot log in under their own account. It allows any number of users to access MATLAB on that specific computer, though not simultaneously. This option is generally suited for lab/shared computers.

        The license fee can be covered using individual professional funding sources (e.g., bench fees, grant money, etc.), depending on your contractual situation. For more details, please discuss with your PI.

    ???+ steps "Request access from ICTS"
        - The information for Matlab can be found [here](https://icts.kuleuven.be/sc/english/software/matlab). The **request form** can be found at [this link](https://www.groupware.kuleuven.be/sites/klantencentrum/Paginas/AanvraagformulierMatlab.aspx). 
        - The u-number workflowreceiver is `u0088446` (Agna Mariën) 
        - The number for the organizational unit is `53197848` (Brain and Cognition). 
        - In the credit section, fill in the funding code of the funding source that will cover the license fee.  

    ???+ steps "Download MATLAB"
        - Once approved, get the MATLAB installation files from the [KU Leuven portal](https://www.mathworks.com/academia/tah-portal/ku-leuven-30919019.html). You will receive an email once approved with this link.
        - Follow the instructions to download the installer for your operating system.

    ???+ steps "Install and activate MATLAB"
        - Run the MATLAB installer and follow the on-screen instructions.
        - During the activation process, select "Individual License" and log in with your MathWorks account.
        - Input the license key provided through the ICTS License Catalogue when prompted.

    ??? tip "Updating your PC registration"
        To change your registered computer name or IP address:

        1. Go to https://icts.kuleuven.be/apps/license
        2. Click the pencil icon under "register your PC"
        3. Update your hostname and IP address as needed

## Other frequently used tools

Here are some programs we frequently use in the lab, which you might find useful to download:

??? deflist "TeamViewer"
    For remote access to a desktop PC, e.g. a lab desktop PC that runs your analyses.

    1. Download the free **private** version from the [official website](https://www.teamviewer.com/en/download/windows/).
    2. Create an account:
        - Open TeamViewer and click "Sign Up".
        - Enter your email, name, and a strong password.
        - Verify your email address.
    3. Add a computer:
        - Sign in and go to "Computers & Contacts".
        - Click "Add Computer".
        - Name the computer (e.g., "Lab Desktop").
        - Click "Add" to save.
    4. Connect:
        - Open TeamViewer and log in.
        - Find the computer in your list.
        - Double-click to connect.
        - Enter the remote computer's password when prompted.

??? deflist "AnyDesk"
    A good alternative if TeamViewer is inaccessible. [Install the free private version](https://anydesk.com/en). It is advisable to install and configure both TeamViewer and AnyDesk to avoid being locked out if one of them is not accessible.

??? deflist "Google Chrome"
    This is the preferred web browser.

??? deflist "Microsoft Teams"
    KU Leuven offers [MS Teams](https://admin.kuleuven.be/icts/english/teams/index) for co-working and communication purposes. For most people, it is possible to reach other MS Teams users, but not to call (or be called by) external telephone numbers (landline and mobile). If you do need this functionality, you can request a phone number with ICTS (see [this page](https://admin.kuleuven.be/icts/english/teams/calling-in-teams/teams_calling)).

??? deflist "SSL VPN Pulse Client / Ivanti Secure Access Client"
    The VPN offered by the university. For more information, check out this [link](https://admin.kuleuven.be/icts/services/vpn/).

??? deflist "Overleaf"
    An online <span class="latex">L<sup>a</sup>T<sub>e</sub>X</span> editor for collaborative writing and publishing. It is a powerful tool for academic writing, especially for scientific papers and theses. Here's why it's important:

    1. **<span class="latex">L<sup>a</sup>T<sub>e</sub>X</span>-based**: Produces high-quality, professional-looking documents with complex equations and formatting.
    2. **Collaboration**: Real-time collaboration with co-authors, similar to Google Docs.
    3. **Version control**: Tracks changes and allows reverting to previous versions.
    4. **Journal templates**: Many journals provide <span class="latex">L<sup>a</sup>T<sub>e</sub>X</span> templates that can be directly used in Overleaf, streamlining the submission process.
    5. **Integration**: Works with reference managers like Mendeley and Zotero.
    6. **Accessibility**: Web-based, so you can work from any computer without installing software.

    While <span class="latex">L<sup>a</sup>T<sub>e</sub>X</span> has a learning curve, investing time in learning it can significantly improve your academic writing workflow and the quality of your documents.

!!! tip "Administrative privileges on KU Leuven PCs"
    In case you have issues installing software (e.g., because of lack of administrator access), you can double click the "Make Me Admin" icon on your Windows desktop and follow the instructions to get temporary administrator rights on your computer. Additionally, make sure to install the software in `C:\Workdir\MyApps\`. Please contact the ICT helpdesk if problems persist.

## Recommended research software

Beyond the lab essentials listed above, here are tools commonly used for research at Hoplab:

| Category | Tools |
|----------|-------|
| **Reference managers** | [Zotero](https://www.zotero.org/) (recommended), [Mendeley](https://www.mendeley.com/) |
| **Text editors / IDEs** | [Spyder](../research/coding/environment-setup.md#setting-up-spyder-for-python-projects) (Python analysis, what the wiki teaches), [VSCode](https://code.visualstudio.com/) (web experiments, general editing) |
| **Programming** | [Python](https://www.python.org/) (via Miniforge), [R](https://www.r-project.org/) + [RStudio](https://posit.co/products/open-source/rstudio/); see [Environment & editor setup](../research/coding/environment-setup.md#setting-up-a-conda-environment) |
| **Experiment building** | [PsychoPy](https://www.psychopy.org/), [jsPsych](https://www.jspsych.org/); see [Set up your experiment](../research/behaviour/experimental-setup/index.md) |
| **EEG acquisition** | [BioSemi ActiView](https://www.biosemi.com/products.htm) (for BioSemi ActiveTwo systems) |
| **Version control** | [Git](https://git-scm.com/) + [GitHub Desktop](https://desktop.github.com/) (optional GUI); see [Version control](../research/coding/version-control.md) |
| **Writing** | [Overleaf](https://www.overleaf.com/) (see above), <span class="latex">L<sup>a</sup>T<sub>e</sub>X</span> |
| **Image editing** | [GIMP](https://www.gimp.org/) (raster), [Inkscape](https://inkscape.org/) (vector) |
| **Literature search** | [Semantic Scholar](https://www.semanticscholar.org/), [Elicit](https://elicit.com/), [Google Scholar](https://scholar.google.com/) |

!!! tip "KU Leuven software catalogue"
    KU Leuven provides access to a range of software packages through campus licences. For an overview of available software and information on licences and installation, see the [KU Leuven software catalogue](https://admin.kuleuven.be/icts/english/services/software).

    For an overview of research software and tools used specifically within the **Faculty of Psychology and Educational Sciences (PPW)**, see the [PPW Research Infrastructure Teams channel](https://teams.microsoft.com/l/entity/0d820ecd-def2-4297-adad-78056cde7c78/_djb2_msteams_prefix_3935117037?context=%7B%22channelId%22%3A%2219%3A5b7757aa9d98480a9c2915a7c9c9b613%40thread.tacv2%22%7D&tenantId=3973589b-9e40-4eb5-800e-b0b6383d1621).

!!! tip "Zotero storage"
    Zotero storage under a free account is limited to 300 MB. Instead of turning over to a subscription you can save PDFs to your own OneDrive/Sharepoint while still keeping the references in Zotero connected. To do so, follow the instructions [here](https://onderzoektips.ugent.be/en/tips/00002290/)

## Data visualisation tools

A selection of tools for creating figures, charts, and visualisations for publications and presentations:

- **[BioRender](https://www.biorender.com/)** — Create scientific figures and diagrams with a drag-and-drop interface. Free for educational use; paid plans for publication-quality exports.
- **[Datawrapper](https://www.datawrapper.de/)** — Build clean, responsive charts and maps directly in your browser. Great for quick, publication-ready visualisations.
- **[Flourish](https://flourish.studio/)** — Create interactive and animated visualisations (bar charts, scatter plots, story-driven graphics).
- **[matplotlib](https://matplotlib.org/)** / **[seaborn](https://seaborn.pydata.org/)** — Python libraries for static and statistical plots. Seaborn builds on matplotlib with a higher-level interface and attractive defaults.
- **[ggplot2](https://ggplot2.tidyverse.org/)** — The go-to R plotting library, based on the Grammar of Graphics. Excellent for publication-quality figures.
- **[Inkscape](https://inkscape.org/)** — Free, open-source vector graphics editor. Useful for post-processing figures (adjusting layouts, fonts, and colours for publication).
- **[GIMP](https://www.gimp.org/)** — Free raster image editor for photo editing and bitmap manipulation.

<!--
__TODO__: Verify and expand the Data Visualisation Tools section above. Confirm the tool list is still relevant, add any tools commonly used in the lab, and remove any that are not recommended.
-->

## Email forwarding for PhD students

If you have both a student address (`@student.kuleuven.be`) and a professional address (`@kuleuven.be`), you can set up automatic forwarding so you never miss messages sent to the wrong address.

???+ tip "Forward your student email to your professional address"
    <div class="steps-list" markdown>

    1. Go to [KU Leuven Outlook Web Access](https://outlook.office.com/) and sign in with your **student** account (r-number).
    2. Click the **gear icon** (Settings) in the top-right corner, then select **View all Outlook settings**.
    3. Navigate to **Mail > Forwarding**.
    4. Enable forwarding and enter your professional email address (`firstname.lastname@kuleuven.be`).
    5. Optionally check "Keep a copy of forwarded messages" if you want to retain emails in your student inbox as well.
    6. Click **Save**.

    </div>

    You can verify it works by sending a test email to your student address and checking your professional inbox.

## Communication channels

The overview of the lab's channels, with who gives access to each, is on [Mailing lists and channels](mailing-lists.md#communication-channels).

## Encrypting external hard drives

When storing research data on external drives, encryption is strongly recommended to protect sensitive information (e.g., participant data).
This can be done as follows:

=== "Windows (BitLocker)"

    On KU Leuven managed PCs, BitLocker is typically pre-enabled. To encrypt an external drive:

    <div class="steps-list" markdown>

    1. Insert the external hard drive.
    2. Open **File Explorer**, right-click the drive, and select **Turn on BitLocker**.
    3. Choose how you want to unlock the drive (password is the simplest option).
    4. Save or print the **recovery key** — store it securely (e.g., in your OneDrive or a password manager). Without this key, you cannot recover data if you forget the password.
    5. Choose **Encrypt entire drive** and click **Start encrypting**.

    </div>

=== "Mac (Disk Utility)"

    !!! warning
        Erasing the drive will delete all existing data. Back up any important files before encrypting.

    <div class="steps-list" markdown>

    1. Insert the external hard drive.
    2. Open **Disk Utility** (Applications > Utilities > Disk Utility).
    3. Select the external drive in the sidebar and click **Erase**.
    4. Set the **Format** to **APFS (Encrypted)** or **Mac OS Extended (Journaled, Encrypted)**.
    5. Enter and confirm a password. Store this password securely.
    6. Click **Erase** to format and encrypt the drive.

    </div>

## Printing

Find info on how to install printing services on your desktop or laptop connected to the KU Leuven or faculty network [here](https://ppw.kuleuven.be/ppw-dict/faq/index.htm#printers).

On the second floor, the printer names are:

- PRLBP (Black & White printer)
- PRLBP2 (Color printer)

Downstairs on the ground floor, the printer names are:

- PRLEP1 (Black & White printer near kitchen LEP) (out of service, noted March 2026)
- PRLEP3 (Color printer near kitchen LEP) (out of service, noted March 2026)
- PRLEP (Color printer in downstairs hallway)

If the installation doesn’t work, or you are using a windows desktop or laptop not connected to the KU Leuven or faculty network, use a USB key to print on the black and white printer in room 02.28. You can also get permanent access by asking [Manou](https://www.kuleuven.be/wieiswie/en/person/00160497) to add you to the list of users. Alternatively, you can try out the [KU Leuven Web Print](https://ghum.kuleuven.be/EN/icthw/printing-through-ku-leuven-web-print).

For **Mac users**, follow the instructions on [this page](https://ppw.kuleuven.be/ppw-dict/dictservicedesk/mac-osx-configuration) to print from your personal computer.
