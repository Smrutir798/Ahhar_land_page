/**
 * Google Apps Script to receive data from Ahhar.AI landing page
 * and store it in Google Sheets.
 * 
 * Instructions:
 * 1. Open Google Sheets (https://sheets.google.com).
 * 2. Create a new blank spreadsheet.
 * 3. In the menu, go to Extensions -> Apps Script.
 * 4. Replace the existing default code with this script.
 * 5. Click Save (floppy disk icon).
 * 6. Click "Deploy" -> "New deployment".
 * 7. Choose type "Web app".
 * 8. Set Description to "Ahhar Landing Page Lead Capture".
 * 9. Set Execute as: "Me" (your email).
 * 10. Set Who has access: "Anyone" (this is critical for public form submissions).
 * 11. Click "Deploy", authorize permissions when prompted, and copy the "Web app URL".
 * 12. Paste the copied URL into the `GOOGLE_SHEET_WEBAPP_URL` variable in your `src/App.tsx` file.
 */

function doPost(e) {
  // Set up CORS headers
  var headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };
  
  try {
    // Check if post data exists
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "error",
        message: "No data received"
      }))
      .setMimeType(ContentService.MimeType.JSON)
      .setHeaders(headers);
    }
    
    // Parse the payload from the request
    var data = JSON.parse(e.postData.contents);
    var formType = data.formType || "unknown";
    var timestamp = data.timestamp || new Date().toISOString();
    
    // Open the active spreadsheet
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet;
    
    if (formType === "demo_booking") {
      // Get or create "Demo Bookings" sheet
      sheet = ss.getSheetByName("Demo Bookings");
      if (!sheet) {
        sheet = ss.insertSheet("Demo Bookings");
        // Create headers
        sheet.appendRow(["Timestamp", "Restaurant Name", "Contact Email", "Phone Number"]);
        // Format headers bold
        sheet.getRange("A1:D1").setFontWeight("bold").setBackground("#f3f4f6");
      }
      
      // Append the data row
      sheet.appendRow([
        timestamp,
        data.restaurantName || "",
        data.contactEmail || "",
        data.phoneNumber || ""
      ]);
      
    } else if (formType === "support_ticket") {
      // Get or create "Support Tickets" sheet
      sheet = ss.getSheetByName("Support Tickets");
      if (!sheet) {
        sheet = ss.insertSheet("Support Tickets");
        // Create headers
        sheet.appendRow(["Timestamp", "Contact Email", "Issue Topic", "Description"]);
        // Format headers bold
        sheet.getRange("A1:D1").setFontWeight("bold").setBackground("#f3f4f6");
      }
      
      // Append the data row
      sheet.appendRow([
        timestamp,
        data.contactEmail || "",
        data.topic || "",
        data.description || ""
      ]);
      
    } else {
      // Handle generic log sheet if formType is unknown
      sheet = ss.getSheetByName("Other Submissions");
      if (!sheet) {
        sheet = ss.insertSheet("Other Submissions");
        sheet.appendRow(["Timestamp", "Raw Payload"]);
        sheet.getRange("A1:B1").setFontWeight("bold").setBackground("#f3f4f6");
      }
      sheet.appendRow([
        timestamp,
        JSON.stringify(data)
      ]);
    }
    
    // Return success response
    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Data recorded successfully in sheet: " + sheet.getName()
    }))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeaders(headers);
    
  } catch (error) {
    // Return error details
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    }))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeaders(headers);
  }
}

// Handle OPTIONS preflight requests (required for standard web client fetches)
function doOptions(e) {
  var headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400"
  };
  return ContentService.createTextOutput("")
    .setMimeType(ContentService.MimeType.TEXT)
    .setHeaders(headers);
}

// Simple GET test handler to verify the web app is running in browser
function doGet(e) {
  var headers = {
    "Access-Control-Allow-Origin": "*"
  };
  return ContentService.createTextOutput(JSON.stringify({
    status: "active",
    message: "Ahhar.AI Google Sheets Web App endpoint is live."
  }))
  .setMimeType(ContentService.MimeType.JSON)
  .setHeaders(headers);
}
