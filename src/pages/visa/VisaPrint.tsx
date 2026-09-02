import "./VisaPrint.css";
import { useEffect } from "react";
import type { Visa } from "./Visa";

type Props = {
  visa: Visa;
};

export default function VisaPrint({
  visa,
}: Props) {

  useEffect(() => {

    const printWindow = window.open(
      "",
      "_blank",
      "width=1100,height=900"
    );

    if (!printWindow) return;

    const safe = (value: any) => {

      if (
        value === null ||
        value === undefined ||
        value === ""
      ) {
        return "-";
      }

      return value;

    };

    const money = (
      value: number | undefined
    ) => {

      return `PKR ${Number(
        value || 0
      ).toLocaleString()}`;

    };

    const printedDate =
      new Date().toLocaleString();

    const html = `

<!DOCTYPE html>

<html lang="en">

<head>

<meta charset="UTF-8">

<meta
name="viewport"
content="width=device-width, initial-scale=1.0"
/>

<title>
Visa Report
</title>

<style>

*{
margin:0;
padding:0;
box-sizing:border-box;
font-family:Arial,Helvetica,sans-serif;
}

body{
background:#F4F7FB;
padding:30px;
color:#222;
}

.page{
width:210mm;
min-height:297mm;
margin:auto;
background:#fff;
padding:15mm;
position:relative;
box-shadow:0 0 20px rgba(0,0,0,.08);
}

.watermark{
position:absolute;
top:45%;
left:50%;
transform:translate(-50%,-50%) rotate(-30deg);
font-size:90px;
font-weight:800;
color:rgba(37,99,235,.05);
pointer-events:none;
user-select:none;
}

.header{
display:flex;
justify-content:space-between;
align-items:flex-start;
border-bottom:3px solid #2563EB;
padding-bottom:18px;
margin-bottom:25px;
}

.company{
display:flex;
gap:16px;
align-items:center;
}

.logo{
width:75px;
height:75px;
background:#2563EB;
border-radius:12px;
display:flex;
justify-content:center;
align-items:center;
color:#fff;
font-size:30px;
font-weight:bold;
}

.company h1{
font-size:30px;
color:#1D4ED8;
margin-bottom:4px;
}

.company p{
font-size:13px;
color:#666;
line-height:1.7;
}

.report{
text-align:right;
}

.report h2{
font-size:26px;
margin-bottom:10px;
}

.top-table{
border-collapse:collapse;
font-size:13px;
}

.top-table td{
padding:5px 10px;
}

.section{
margin-top:28px;
}

.section-title{
background:#2563EB;
color:#fff;
padding:10px 14px;
font-size:16px;
font-weight:bold;
border-radius:8px;
margin-bottom:12px;
}

.info-table{
width:100%;
border-collapse:collapse;
}

.info-table td{
border:1px solid #D1D5DB;
padding:10px;
font-size:14px;
}

.label{
background:#F3F4F6;
font-weight:bold;
width:22%;
}

</style>

</head>

<body>

<div class="page">

<div class="watermark">

AMYRA

</div>

<div class="header">

<div class="company">

<div class="logo">

AT

</div>

<div>

<h1>

AMYRA TRAVEL & TOURS

</h1>

<p>

Professional Visa Management System

</p>

<p>

Karachi • Pakistan

</p>

</div>

</div>

<div class="report">

<h2>

VISA REPORT

</h2>

<table class="top-table">

<tr>

<td><strong>Visa ID</strong></td>

<td>${safe(visa.visaId)}</td>

</tr>

<tr>

<td><strong>Status</strong></td>

<td>${safe(visa.status)}</td>

</tr>

<tr>

<td><strong>Printed</strong></td>

<td>${printedDate}</td>

</tr>

</table>

</div>

</div>

<div class="section">

<div class="section-title">

Applicant Information

</div>

<table class="info-table">

<tr>

<td class="label">Applicant Name</td>

<td>${safe(visa.applicant)}</td>

<td class="label">Passport Number</td>

<td>${safe(visa.passport)}</td>

</tr>

<tr>

<td class="label">Destination Country</td>

<td>${safe(visa.country)}</td>

<td class="label">Visa Type</td>

<td>${safe(visa.visaType)}</td>

</tr>

<tr>

<td class="label">Current Status</td>

<td>${safe(visa.status)}</td>

<td class="label">Case Officer</td>

<td>${safe(visa.officer)}</td>

</tr>

<tr>

<td class="label">Created Date</td>

<td>${safe(visa.createdDate)}</td>

<td class="label">Updated Date</td>

<td>${safe(visa.updatedDate)}</td>

</tr>

</table>

</div>

<div class="section">

<div class="section-title">

Embassy & Travel Information

</div>

<table class="info-table">

<tr>

<td class="label">Embassy Appointment</td>

<td>${safe(visa.embassyAppointment)}</td>

<td class="label">Passport Collection</td>

<td>${safe(visa.passportCollection)}</td>

</tr>

<tr>

<td class="label">Travel Date</td>

<td>${safe(visa.travelDate)}</td>

<td class="label">Arrival Card</td>

<td>${safe(visa.arrivalCard)}</td>

</tr>

<tr>

<td class="label">Arrival Status</td>

<td>${safe(visa.arrivalStatus)}</td>

<td class="label">Reporting Required</td>

<td>${safe(visa.reportingRequired)}</td>

</tr>

<tr>

<td class="label">Reporting Status</td>

<td>${safe(visa.reportingStatus)}</td>

<td class="label">Officer</td>

<td>${safe(visa.officer)}</td>

</tr>

</table>

</div>

<div class="section">

<div class="section-title">

Financial Information

</div>

<table class="info-table">

<tr>

<td class="label">

Visa Cost

</td>

<td>

${money(visa.cost)}

</td>

<td class="label">

Selling Price

</td>

<td>

${money(visa.selling)}

</td>

</tr>

<tr>

<td class="label">

Net Profit

</td>

<td colspan="3">

<div
style="
background:#ECFDF5;
padding:16px;
text-align:center;
font-size:24px;
font-weight:bold;
color:#15803D;
border-radius:8px;
"
>

${money(visa.profit)}

</div>

</td>

</tr>

</table>

</div>

<div
style="
display:flex;
gap:20px;
margin-top:20px;
"
>

<div
style="
flex:1;
background:#FEF2F2;
border-top:4px solid #DC2626;
padding:18px;
text-align:center;
border-radius:8px;
"
>

<div
style="
font-size:13px;
color:#666;
margin-bottom:6px;
"
>

Buying

</div>

<div
style="
font-size:24px;
font-weight:bold;
color:#DC2626;
"
>

${money(visa.cost)}

</div>

</div>

<div
style="
flex:1;
background:#EFF6FF;
border-top:4px solid #2563EB;
padding:18px;
text-align:center;
border-radius:8px;
"
>

<div
style="
font-size:13px;
color:#666;
margin-bottom:6px;
"
>

Selling

</div>

<div
style="
font-size:24px;
font-weight:bold;
color:#2563EB;
"
>

${money(visa.selling)}

</div>

</div>

<div
style="
flex:1;
background:#ECFDF5;
border-top:4px solid #16A34A;
padding:18px;
text-align:center;
border-radius:8px;
"
>

<div
style="
font-size:13px;
color:#666;
margin-bottom:6px;
"
>

Profit

</div>

<div
style="
font-size:24px;
font-weight:bold;
color:#16A34A;
"
>

${money(visa.profit)}

</div>

</div>

</div>


<div class="section">

<div class="section-title">

Notes & Remarks

</div>

<div
style="
border:1px solid #D1D5DB;
border-radius:8px;
padding:16px;
min-height:120px;
background:#FAFAFA;
white-space:pre-wrap;
line-height:1.7;
font-size:14px;
"
>

${safe(visa.notes)}

</div>

</div>

<div class="section">

<div class="section-title">

Official Remarks

</div>

<table class="info-table">

<tr>

<td class="label">

Application Status

</td>

<td>

${safe(visa.status)}

</td>

<td class="label">

Prepared By

</td>

<td>

${safe(visa.officer)}

</td>

</tr>

<tr>

<td class="label">

Verification

</td>

<td>

Verified & Computer Generated

</td>

<td class="label">

System

</td>

<td>

TravelOS CRM

</td>

</tr>

<tr>

<td class="label">

Report Generated

</td>

<td>

${printedDate}

</td>

<td class="label">

Record ID

</td>

<td>

${safe(visa.visaId)}

</td>

</tr>

</table>

</div>

<div
style="
margin-top:45px;
display:flex;
justify-content:space-between;
align-items:flex-end;
"
>

<div
style="
width:240px;
text-align:center;
"
>

<div
style="
border-top:2px solid #000;
margin-top:60px;
padding-top:8px;
font-weight:bold;
"
>

Prepared By

</div>

<p
style="
font-size:13px;
margin-top:6px;
"
>

${safe(visa.officer)}

</p>

</div>

<div
style="
width:240px;
text-align:center;
"
>

<div
style="
border-top:2px solid #000;
margin-top:60px;
padding-top:8px;
font-weight:bold;
"
>

Authorized Signature

</div>

<p
style="
font-size:13px;
margin-top:6px;
"
>

AMYRA TRAVEL & TOURS

</p>

</div>

</div>


<hr
style="
margin-top:45px;
margin-bottom:18px;
"
>

<div
style="
text-align:center;
font-size:12px;
color:#666;
line-height:1.8;
"
>

<strong>

AMYRA TRAVEL & TOURS

</strong>

<br>

Professional Visa Management System

<br>

Karachi • Pakistan

<br><br>

This report was automatically generated by

<strong>

TravelOS CRM

</strong>

and does not require a manual signature.

<br>

© 2026 TravelOS CRM — All Rights Reserved.

</div>

</div>

</body>

</html>

`;

printWindow.document.open();

printWindow.document.write(html);

printWindow.document.close();

printWindow.focus();

setTimeout(() => {

  printWindow.print();

}, 500);

setTimeout(() => {

  printWindow.close();

}, 1200);

}, [visa]);

return null;

}