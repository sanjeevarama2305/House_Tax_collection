NEXORA Property Tax Portal

Files:
- index.html: interface and forms
- style.css: Nebula Blue theme
- script.js: browser prototype logic

Run:
1. Extract this folder.
2. Open the folder in VS Code.
3. Open index.html with Live Server, or open it directly in a browser.

Prototype access:
- Citizen: create an account from Citizen Login, then sign in.
- Office: username `officer`, password `Office@123`.

IMPORTANT LIMITATIONS:
This is a front-end prototype. User credentials and property/payment data are stored in browser localStorage and are not secure or shared across devices. The office login is a temporary demonstration credential, not production authentication. Do not use real personal data.
The Google Pay and PhonePe options are interface selections only. They do not launch payment apps or collect money. Real payments require an authorized merchant account and server-side integration with a payment gateway (for example, a compliant UPI/payment provider), signed server requests, verified webhook/callback confirmation, and official municipal authorization. Never mark a tax as paid based only on a browser-side action.
Tax formula/rates are placeholders and must be replaced with official municipal assessment rules.
