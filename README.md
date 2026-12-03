# zepp-mod

Custom watch faces for Zepp OS (Amazfit) smartwatches.

## Install

1. Install the Zeus CLI and log in with your Zepp account.

   ```sh
   npm i -g @zeppos/zeus-cli
   zeus login
   ```

2. Turn on developer mode in the Zepp phone app: **Profile → Settings → About**, tap the Zepp logo 7 times.

3. Build a preview from the repo root. It prints a QR code.

   ```sh
   zeus preview
   ```

4. In the Zepp app go to **Profile → Developer Mode → Scan**, scan the QR code, and the face installs on the watch.
