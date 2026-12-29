"""MkDocs hooks of the wiki (listed under ``hooks:`` in mkdocs.yml).

The Quick start page (``docs/contribute.md``) is generated from ``README.md``
by ``scripts/prepare_docs.sh`` at build time, so an edit made to the generated
file is overwritten by the next build. The hook below sends the page's edit
button to ``README.md``, the file a contributor has to change.
"""

# The generated page, as MkDocs names it, and the file it is generated from.
GENERATED_PAGE = "contribute.md"
SOURCE_FILE = "README.md"


def on_pre_page(page, config, files):
    """Point the edit button of the generated Quick start page at its source.

    Parameters
    ----------
    page : mkdocs.structure.pages.Page
        The page about to be read.
    config : mkdocs.config.defaults.MkDocsConfig
        The site configuration; ``repo_url`` gives the repository address.
    files : mkdocs.structure.files.Files
        All files of the site (not used).

    Returns
    -------
    mkdocs.structure.pages.Page
        The same page, with ``edit_url`` changed for the generated page only.
    """
    # Every other page keeps the edit address MkDocs built from edit_uri.
    if page.file.src_uri == GENERATED_PAGE and config.repo_url:
        page.edit_url = f"{config.repo_url.rstrip('/')}/edit/main/{SOURCE_FILE}"
    return page
