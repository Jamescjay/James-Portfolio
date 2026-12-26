# Password-protecting the Microsoft case study

**How it works.** `microsoft.html` in the repo is only a lock screen plus the case study in scrambled form
(AES-256, key made from the password with PBKDF2). The screenshots live in `locked/` as scrambled `.bin` files.
A visitor types the password, their browser unscrambles everything, and the page opens. There is no server and no stored password.

**Never pushed:** the `private/` folder (readable page and readable images). It is listed in `.gitignore`.
Back it up yourself (USB drive or private cloud folder). Without it you cannot edit the case study.

## Day to day
1. Edit `private/microsoft.html` (and keep its images in `private/img/`).
2. Run `node tools/lock.mjs` and type the password twice (it is not saved anywhere, and is not case sensitive).
3. `git add -A microsoft.html locked` then commit and push.

To change the password, run step 2 again with a new one. Old passwords stop working as soon as you push.
To protect another image, put it in `private/img/` and reference it as `img/name.webp` in the page.

## Remove the old readable copy from GitHub history (do this once)
The readable page and screenshots were pushed in earlier commits. Until they are removed from history, anyone can still read them.
Run this in a fresh clone, not in your working folder:

    pip install git-filter-repo
    git clone https://github.com/Jamescjay/James-Portfolio.git clean && cd clean
    git filter-repo --invert-paths --path microsoft.html --path img/oys-before.webp --path img/oys-after.webp
    # copy the new project files over this folder (microsoft.html, locked/, tools/, .gitignore, index.html), then:
    git add -A && git commit -m "Password-protect Microsoft case study"
    git remote add origin https://github.com/Jamescjay/James-Portfolio.git
    git push --force origin main

Your other commits stay. Anyone who already cloned or forked the repo keeps the old copy, and search engines may cache it.
