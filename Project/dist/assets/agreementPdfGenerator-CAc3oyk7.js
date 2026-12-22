import{A as e,d as t,s as n}from"./index-Dmq1v15a.js";var r={name:`file-down`,size:24,node:[[`path`,{d:`M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z`,key:`1oefj6`}],[`path`,{d:`M14 2v5a1 1 0 0 0 1 1h5`,key:`wfsgrz`}],[`path`,{d:`M12 18v-6`,key:`17g6i2`}],[`path`,{d:`m9 15 3 3 3-3`,key:`1npd3o`}]]};r.node;var i=e(r),a={name:`send`,size:24,node:[[`path`,{d:`M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z`,key:`16rpl6`}],[`path`,{d:`M20.7 3.3 9.34 14.66`,key:`zlf921`}]]};a.node;var o=e(a),s={name:`sparkles`,size:24,node:[[`path`,{d:`M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z`,key:`1s2grr`}],[`path`,{d:`M20 2v4`,key:`1rf3ol`}],[`path`,{d:`M22 4h-4`,key:`gwowj6`}],[`circle`,{cx:`4`,cy:`20`,r:`2`,key:`6kqj1y`}]],aliases:[`stars`]};s.node;var c=e(s),l={name:`upload`,size:24,node:[[`path`,{d:`M12 3v12`,key:`1x0j5s`}],[`path`,{d:`m17 8-5-5-5 5`,key:`7q97r8`}],[`path`,{d:`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`,key:`ih7n3h`}]]};l.node;var u=e(l),d=[`application/pdf`,`image/jpeg`,`image/png`],f=[`.pdf`,`.jpg`,`.jpeg`,`.png`],p=[{key:`identityProof`,label:`Identity Proof`,hint:`Dummy sample ID card (PDF, JPG, PNG • Max 5 MB)`},{key:`addressProof`,label:`Address Proof`,hint:`Dummy utility bill or lease sample (PDF, JPG, PNG • Max 5 MB)`},{key:`incomeProof`,label:`Income Proof`,hint:`Dummy salary slip or statement (PDF, JPG, PNG • Max 5 MB)`}];function m(e){if(!e)return`Please select a file to upload.`;let t=(e.name||``).toLowerCase(),n=f.some(e=>t.endsWith(e)),r=d.includes(e.type);return!n&&!r?`Unsupported file format. Only PDF, JPG, and PNG files are allowed.`:e.size<=0?`The selected file is empty.`:e.size>5242880?`File exceeds the 5 MB maximum upload limit.`:``}function h(e){if(!e)return!1;let t=String(e).trim();return/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/.test(t)||/\b[A-Z]{5}\d{4}[A-Z]\b/i.test(t)||/\b\d{11,18}\b/.test(t)}function g(e){let t=Number(e)||0;return t<1024?`${t} B`:t<1048576?`${(t/1024).toFixed(1)} KB`:`${(t/1048576).toFixed(2)} MB`}function _({monthlyIncome:e,existingCommitments:t,requestedAmount:r,interestRate:i,durationMonths:a}){let o=Math.max(0,Number(e)||0),s=Math.max(0,Number(t)||0),c=Math.max(0,Number(r)||0),l=Math.max(0,Number(i)||0),u=Math.max(1,Number(a)||12),d=Math.max(0,o-s),f=o*.5,p=Math.max(0,f-s),{monthlyEmi:m}=n(c,l,u),h=l/12/100,g=0;if(p>0){if(h===0)g=p*u;else{let e=(1+h)**+u;g=p*((e-1)/(h*e))}}g=Math.round(g);let _=o>0?Math.round(s/o*100):100,v=o>0?Math.round((s+m)/o*100):100,y=`Not Eligible`;return o>0&&p>=m&&v<=50?y=`Eligible`:o>0&&v<=60&&d>m&&(y=`Review Required`),{monthlyIncome:o,existingCommitments:s,disposableIncome:Math.round(d),availableEmiCapacity:Math.round(p),requestedEmi:Math.round(m),maxEligibleLoanAmount:g,currentFoirPct:_,projectedFoirPct:v,eligibilityStatus:y}}function v(e,t,n){let r=String(t?.applicantName||`Sample Applicant`).replace(/[<>&"']/g,``),i=String(t?.id||`FIN-VER-DEMO`).replace(/[<>&"']/g,``),a=String(n?.fileName||`sample-document.pdf`).replace(/[<>&"']/g,``),o=String(t?.sampleRefCode||`DEMO-REF-001`).replace(/[<>&"']/g,``),s=`
    <svg xmlns="http://www.w3.org/2000/svg" width="760" height="460" viewBox="0 0 760 460">
      <defs>
        <linearGradient id="hdr" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#0B1F3A"/>
          <stop offset="100%" stop-color="#0D9488"/>
        </linearGradient>
      </defs>
      <rect width="760" height="460" rx="18" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
      <rect x="0" y="0" width="760" height="84" rx="18" fill="url(#hdr)"/>
      <rect x="0" y="64" width="760" height="20" fill="url(#hdr)"/>
      <text x="34" y="38" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="20" font-weight="bold">
        FINOVA FINANCE — DUMMY ${e.toUpperCase()}
      </text>
      <text x="34" y="62" fill="#99F6E4" font-family="Arial, sans-serif" font-size="12" font-weight="bold">
        PORTFOLIO DEMONSTRATION DOCUMENT • NOT FOR REAL KYC USE
      </text>

      <rect x="34" y="112" width="692" height="250" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
      <text x="56" y="148" fill="#64748B" font-family="Arial, sans-serif" font-size="12" font-weight="bold">APPLICANT NAME (SAMPLE)</text>
      <text x="56" y="172" fill="#0B1F3A" font-family="Arial, sans-serif" font-size="18" font-weight="bold">${r}</text>

      <text x="410" y="148" fill="#64748B" font-family="Arial, sans-serif" font-size="12" font-weight="bold">VERIFICATION CASE ID</text>
      <text x="410" y="172" fill="#0D9488" font-family="monospace" font-size="16" font-weight="bold">${i}</text>

      <line x1="56" y1="196" x2="704" y2="196" stroke="#E2E8F0" stroke-width="1"/>

      <text x="56" y="230" fill="#64748B" font-family="Arial, sans-serif" font-size="12" font-weight="bold">DOCUMENT CATEGORY</text>
      <text x="56" y="252" fill="#0F172A" font-family="Arial, sans-serif" font-size="15" font-weight="bold">${e}</text>

      <text x="410" y="230" fill="#64748B" font-family="Arial, sans-serif" font-size="12" font-weight="bold">DEMO REFERENCE CODE</text>
      <text x="410" y="252" fill="#0F172A" font-family="monospace" font-size="15" font-weight="bold">${o}</text>

      <text x="56" y="298" fill="#64748B" font-family="Arial, sans-serif" font-size="12" font-weight="bold">UPLOADED FILE METADATA</text>
      <text x="56" y="320" fill="#334155" font-family="monospace" font-size="13">${a} • ${g(n?.fileSize||148200)}</text>

      <rect x="34" y="384" width="692" height="46" rx="10" fill="#FEF3C7" stroke="#FDE68A"/>
      <text x="54" y="412" fill="#92400E" font-family="Arial, sans-serif" font-size="12" font-weight="bold">
        NOTICE: Simulated dummy document preview. Real identity verification requires authorized KYC channels.
      </text>
    </svg>
  `;return`data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`}function y(e,t=`INR`){let n=Number(e)||0,r=new Intl.NumberFormat(t===`INR`?`en-IN`:`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);return t===`INR`?`INR ${r}`:`USD ${r}`}function b(e){return String(e||``).replace(/\\/g,`\\\\`).replace(/\(/g,`\\(`).replace(/\)/g,`\\)`).replace(/[^\x20-\x7E]/g,` `)}function x(e,t=84){let n=String(e||``).split(/\s+/),r=[],i=``;for(let e of n)i?i.length+1+e.length<=t?i+=` ${e}`:(r.push(i),i=e):i=e;return i&&r.push(i),r}function S(e){let t=e.join(`
`),n=[`1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
`,`2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
`,`3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>
endobj
`,`4 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
`,`5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>
endobj
`,`6 0 obj\n<< /Length ${t.length} >>\nstream\n${t}\nendstream\nendobj\n`],r=`%PDF-1.4
`,i=[0];for(let e of n)i.push(r.length),r+=e;let a=r.length;r+=`xref\n0 ${n.length+1}\n`,r+=`0000000000 65535 f 
`;for(let e=1;e<i.length;e+=1)r+=`${String(i[e]).padStart(10,`0`)} 00000 n \n`;return r+=`trailer\n<< /Size ${n.length+1} /Root 1 0 R >>\nstartxref\n${a}\n%%EOF`,new Blob([r],{type:`application/pdf`})}function C({loan:e,customer:n,verification:r,eligibility:i,currency:a=`INR`}){let o=[],s=(e,t,n,{bold:r=!1,size:i=10,color:a=[15,23,42]}={})=>{let[s,c,l]=a.map(e=>(e/255).toFixed(3)),u=r?`/F2`:`/F1`;o.push(`BT ${u} ${i} Tf ${s} ${c} ${l} rg 1 0 0 1 ${e} ${t} Tm (${b(n)}) Tj ET`)},c=(e,t,n,r,{fill:i,stroke:a}={})=>{if(i&&a){let[s,c,l]=i.map(e=>(e/255).toFixed(3)),[u,d,f]=a.map(e=>(e/255).toFixed(3));o.push(`${s} ${c} ${l} rg ${u} ${d} ${f} RG ${e} ${t} ${n} ${r} re B`)}else if(i){let[a,s,c]=i.map(e=>(e/255).toFixed(3));o.push(`${a} ${s} ${c} rg ${e} ${t} ${n} ${r} re f`)}else if(a){let[i,s,c]=a.map(e=>(e/255).toFixed(3));o.push(`${i} ${s} ${c} RG ${e} ${t} ${n} ${r} re S`)}},l=(e,t,n,r,i=[203,213,225])=>{let[a,s,c]=i.map(e=>(e/255).toFixed(3));o.push(`${a} ${s} ${c} RG 0.8 w ${e} ${t} m ${n} ${r} l S`)};c(0,754,595,88,{fill:[11,31,58]}),c(0,750,595,4,{fill:[13,148,136]}),s(44,800,`FINOVA FINANCE`,{bold:!0,size:19,color:[255,255,255]}),s(44,780,`LOAN SANCTION & CREDIT AGREEMENT (PORTFOLIO DEMO)`,{size:9.5,color:[153,246,228]}),s(410,800,`Ref: AGR-${e.id}`,{size:9,color:[226,232,240]}),s(410,784,`Date: ${t(new Date().toISOString())}`,{size:9,color:[226,232,240]}),s(44,718,`1. BORROWER & VERIFICATION SUMMARY`,{bold:!0,size:11.5,color:[11,31,58]}),c(44,614,507,92,{fill:[248,250,252],stroke:[226,232,240]});let u=(e,t,n,r)=>{s(e,t,`${n}:`,{bold:!0,size:9,color:[100,116,139]}),s(e+98,t,String(r||`-`),{size:9.5,color:[15,23,42]})};u(58,686,`Borrower Name`,e.customerName),u(312,686,`Customer ID`,e.customerId),u(58,666,`Loan Account ID`,e.id),u(312,666,`Verification ID`,r?.id||`N/A`),u(58,646,`Employment`,r?.employmentType||`Salaried`),u(312,646,`Monthly Income`,y(r?.monthlyIncome||0,a)),u(58,626,`Contact Email`,n?.email||`demo@finovafinance.com`),u(312,626,`Loan Status`,e.status),s(44,584,`2. SANCTIONED LOAN TERMS & REPAYMENT`,{bold:!0,size:11.5,color:[11,31,58]}),c(44,474,507,98,{fill:[255,255,255],stroke:[226,232,240]}),u(58,550,`Loan Facility`,e.loanType),u(312,550,`Principal Amount`,y(e.amount,a)),u(58,530,`Interest Rate`,`${e.interestRate}% per annum`),u(312,530,`Tenure`,`${e.durationMonths} Monthly EMIs`),u(58,510,`Monthly EMI`,y(e.monthlyEmi,a)),u(312,510,`Total Interest`,y(e.totalInterest,a)),u(58,490,`Total Payable`,y(e.totalPayment,a)),u(312,490,`FOIR Assessment`,i?`${i.projectedFoirPct}% (${i.eligibilityStatus})`:`Assessed`),s(44,444,`3. DOCUMENT VERIFICATION RECORD`,{bold:!0,size:11.5,color:[11,31,58]});let d=r?.documents||{},f=[[`Identity Proof`,d.identityProof],[`Address Proof`,d.addressProof],[`Income Proof`,d.incomeProof]],p=422;f.forEach(([e,t])=>{let n=t?.status||`Pending`,r=t?.fileName||`Sample demo file`;s(54,p,`- ${e}:`,{bold:!0,size:9.5,color:[15,23,42]}),s(159,p,`[${n}]`,{bold:!0,size:9.5,color:[13,148,136]}),s(229,p,`File: ${r}`,{size:9.5,color:[71,85,105]}),p-=19}),s(44,336,`4. STANDARD COVENANTS & COMPLIANCE NOTICE`,{bold:!0,size:11.5,color:[11,31,58]});let m=[`1. Repayment: The Borrower agrees to pay the scheduled Monthly EMI on or before each monthly due date.`,`2. Delinquency: Unpaid installments past their due date are flagged as Overdue in the Finova Finance ledger.`,`3. Portfolio Demo Notice: This loan sanction PDF is generated using dummy sample data for demonstration only.`,`4. KYC Compliance Notice: Uploaded files do not constitute real identity verification. Real KYC requires authorized verification.`],h=314;m.forEach(e=>{x(e,86).forEach(e=>{s(48,h,e,{size:9,color:[71,85,105]}),h-=14}),h-=4}),l(44,118,229,118,[148,163,184]),l(366,118,551,118,[148,163,184]),s(44,102,`Authorized Signatory`,{bold:!0,size:9.5,color:[11,31,58]}),s(44,88,`Finova Finance Credit Committee`,{size:8.5,color:[100,116,139]}),s(366,102,`Borrower Acceptance`,{bold:!0,size:9.5,color:[11,31,58]}),s(366,88,`${e.customerName} (${e.customerId})`,{size:8.5,color:[100,116,139]});let g=S(o),_=URL.createObjectURL(g),v=document.createElement(`a`);v.href=_,v.download=`Finova-Loan-Agreement-${e.id}.pdf`,document.body.appendChild(v),v.click(),document.body.removeChild(v),setTimeout(()=>URL.revokeObjectURL(_),1e3)}export{h as a,u as c,i as d,_ as i,c as l,p as n,g as o,v as r,m as s,C as t,o as u};