# Setting Up Google Sheets Integration for Ahhar.AI

Follow these step-by-step instructions to configure your landing page forms (Book a Product Tour & Contact Support) to store submitted lead data directly in a Google Sheet.

---

### Step 1: Create a Google Spreadsheet
1. Go to [Google Sheets](https://sheets.google.com) and create a new blank spreadsheet.
2. Give your spreadsheet a name (e.g., `Ahhar.AI Leads & Support`).

---

### Step 2: Open the Apps Script Editor
1. In the top menu of your Google Sheet, select **Extensions** -> **Apps Script**.
2. This will open the Google Apps Script editor in a new browser tab.
3. Delete any default code in the editor (usually a blank `myFunction`).

---

### Step 3: Paste the Deployment Code
1. Open the [google_apps_script.js](file:///c:/Users/smrut/Desktop/Ahhar_Landing%20page/google_apps_script.js) file from your workspace root.
2. Copy the entire contents of that file and paste it into the Google Apps Script editor.
3. Save the script by clicking the **Save** icon (floppy disk) or pressing `Ctrl + S`.

---

### Step 4: Deploy as a Web App
1. Click the **Deploy** button in the top right corner, then choose **New deployment**.
2. Click the gear icon next to "Select type" and select **Web app**.
3. Configure the deployment settings:
   - **Description**: `Ahhar.AI Lead Capture Form`
   - **Execute as**: `Me (your-google-account@email.com)`
   - **Who has access**: `Anyone` *(Crucial: This allows the public forms on your website to submit data).*
4. Click **Deploy**.
5. Google will ask you to **Authorize Access**. Click the button, sign in to your Google Account, select **Advanced** at the bottom of the prompt, and click **Go to Untitled project (unsafe)** to allow the script permissions.
6. Once authorization is complete, copy the generated **Web app URL** (it ends with `/exec`).

---

### Step 5: Connect URL to the Frontend
1. Open the `.env` file in the root directory of the project.
2. Paste your copied Web App URL next to `VITE_GOOGLE_SHEET_WEBAPP_URL`, for example:
   ```env
   VITE_GOOGLE_SHEET_WEBAPP_URL=https://script.google.com/macros/s/AKfycb.../exec
   ```
3. Save the file. (The application in [src/App.tsx](file:///c:/Users/smrut/Desktop/Ahhar_Landing%20page/src/App.tsx) automatically reads this value).

---

### Step 6: Test the Integration
1. Run `npm run dev` to start your local development server.
2. Open the page in your browser and open either the **Book a Product Tour** modal or the **Contact Support** modal.
3. Fill out the form fields and click submit.
4. Check your Google Spreadsheet! You will see new tabs named **Demo Bookings** and **Support Tickets** created automatically with your submitted data appended.
