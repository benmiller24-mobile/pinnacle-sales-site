# Dealer Hub training media

Put each video here as `<video id>.mp4`, with `<video id>.vtt` (captions) and
`<video id>.jpg` (poster) beside it when they exist. The id is the one in
`src/data/dealerHub/videos.ts`. A video becomes playable in the hub the moment its
`.mp4` is in this folder at build time; nothing else needs editing.

Everything under `/dealer-hub/` is served only to signed-in dealers.

These files are **not committed**: the repository is public and the videos show
order documents. `.gitignore` keeps them out. If the repository is made private,
remove the two ignore lines and commit them like any other file.
