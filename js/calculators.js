(() => {
 const $=(s,r=document)=>r.querySelector(s); const money=n=>Number(n).toLocaleString('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:2}); const pct=n=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:2})+'%';
 const show=(card,html)=>{const r=$('.result',card);r.innerHTML=html;r.classList.add('show');};
 // Mortgage
 $('#mortgageForm')?.addEventListener('submit',e=>{e.preventDefault();const c=e.currentTarget.closest('.calc-card'),P=+$('#m_amount').value,r=+$('#m_rate').value/100/12,n=+$('#m_years').value*12;if(!(P>0&&n>0&&r>=0))return;const q=r?P*r/(1-Math.pow(1+r,-n)):P/n;show(c,`Cuota mensual <strong>${money(q)}</strong><br><span>Total pagado: ${money(q*n)} · Intereses: ${money(q*n-P)}</span>`)});
 // Compound
 $('#compoundForm')?.addEventListener('submit',e=>{e.preventDefault();const c=e.currentTarget.closest('.calc-card'),P=+$('#c_initial').value,A=+$('#c_monthly').value,r=+$('#c_rate').value/100/12,n=+$('#c_years').value*12;if(P<0||A<0||n<1)return;const total=r?P*Math.pow(1+r,n)+A*((Math.pow(1+r,n)-1)/r):P+A*n;show(c,`Capital estimado <strong>${money(total)}</strong><br><span>Aportado: ${money(P+A*n)} · Crecimiento estimado: ${money(total-(P+A*n))}</span>`)});
 // Loan
 $('#loanForm')?.addEventListener('submit',e=>{e.preventDefault();const c=e.currentTarget.closest('.calc-card'),P=+$('#l_amount').value,r=+$('#l_rate').value/100/12,n=+$('#l_years').value*12;if(!(P>0&&n>0&&r>=0))return;const q=r?P*r/(1-Math.pow(1+r,-n)):P/n;show(c,`Cuota mensual <strong>${money(q)}</strong><br><span>Coste total: ${money(q*n)} · Intereses: ${money(q*n-P)}</span>`)});
 // Inflation
 $('#inflationForm')?.addEventListener('submit',e=>{e.preventDefault();const c=e.currentTarget.closest('.calc-card'),P=+$('#i_amount').value,r=+$('#i_rate').value/100,n=+$('#i_years').value;if(!(P>0&&n>0&&r>=0))return;const future=P*Math.pow(1+r,n);show(c,`Para mantener el mismo poder adquisitivo necesitarías <strong>${money(future)}</strong><br><span>Una cantidad de ${money(P)} hoy equivaldría a ${money(future)} dentro de ${n} años con una inflación media del ${pct(r*100)}.</span>`)});
 // Savings
 $('#savingForm')?.addEventListener('submit',e=>{e.preventDefault();const c=e.currentTarget.closest('.calc-card'),A=+$('#s_monthly').value,n=+$('#s_years').value*12,r=+$('#s_rate').value/100/12;if(!(A>=0&&n>0&&r>=0))return;const total=r?A*((Math.pow(1+r,n)-1)/r):A*n;show(c,`Ahorro estimado <strong>${money(total)}</strong><br><span>Has aportado ${money(A*n)}. Diferencia por rentabilidad: ${money(total-A*n)}.</span>`)});
 // ROI
 $('#roiForm')?.addEventListener('submit',e=>{e.preventDefault();const c=e.currentTarget.closest('.calc-card'),P=+$('#roi_initial').value,F=+$('#roi_final').value;if(!(P>0&&F>=0))return;const gain=F-P;show(c,`Resultado <strong>${money(gain)}</strong><br><span>Rentabilidad simple: <b>${pct(gain/P*100)}</b> sobre el capital inicial.</span>`)});
})();
