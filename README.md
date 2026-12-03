1. Install the Zeus CLI.

   ```sh
   npm i -g @zeppos/zeus-cli
   ```

2. Log in with your Zepp account.

   ```sh
   zeus login
   ```

3. Turn on developer mode in the Zepp phone app: **Profile → Settings → About**, tap the Zepp logo 7 times.

4. Build a preview from the repo root. It prints a QR code.

   ```sh
   zeus preview
   ```

5. In the Zepp app go to **Device → General → Developer Mode → Scan**, scan the QR code, and the face installs on the watch.
