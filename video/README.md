# Full video (1080p and 720p, 10 min 19 s)

- `geography-video-02-720p.mp4`: one single file, 1280x720, 30 fps, about 84 MB. Plays directly.
- `geography-video-02-1080p.mp4`: 1920x1080, 30 fps, 618.97 s. GitHub allows files up to 100 MB, so it is split into parts (`.00.part`, `.01.part`, `.02.part`).

Join the 1080p parts on a computer:
`cat geography-video-02-1080p.mp4.*.part > geography-video-02-1080p.mp4`

Windows:
`copy /b geography-video-02-1080p.mp4.00.part+geography-video-02-1080p.mp4.01.part+geography-video-02-1080p.mp4.02.part geography-video-02-1080p.mp4`

Visual plan: see NOTES.md, section "Clip plan (line by line)".
