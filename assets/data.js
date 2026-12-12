/* FLOW demo data: connectors, workflows, steps and run history. Sample data. */
const CONNECTORS=[
 {id:'shopify',name:'Shopify',nameAr:'شوبيفاي',kind:'Trigger',kindAr:'مُشغِّل',color:'#95BF47'},
 {id:'slack',name:'Slack',nameAr:'سلاك',kind:'Action',kindAr:'إجراء',color:'#611F69'},
 {id:'gmail',name:'Gmail',nameAr:'جيميل',kind:'Action',kindAr:'إجراء',color:'#C5221F'},
 {id:'xero',name:'Xero',nameAr:'زيرو',kind:'Action',kindAr:'إجراء',color:'#13B5EA'},
 {id:'sheets',name:'Google Sheets',nameAr:'جوجل شيتس',kind:'Action',kindAr:'إجراء',color:'#0F9D58'},
 {id:'hubspot',name:'HubSpot',nameAr:'هابسبوت',kind:'Action',kindAr:'إجراء',color:'#FF7A59'}
];
const WORKFLOWS=[
 {id:'w1',name:'Order to invoice',nameAr:'من الأوردر للفاتورة',
  desc:'Every new order is validated, invoiced, announced to the warehouse and confirmed to the customer.',
  descAr:'كل أوردر جديد بيتأكد، وبيتعمل له فاتورة، وبيتبلّغ المخزن، وبيتأكد للعميل.',
  trigger:{connector:'shopify',event:'New order',eventAr:'أوردر جديد'},
  steps:[
   {id:'s1',name:'Validate order',nameAr:'تحقق من الأوردر',kind:'code',kindAr:'كود',
    desc:'Required fields must be present before anything is sent.',descAr:'الحقول المطلوبة لازم تكون موجودة قبل أي إرسال.'},
   {id:'s2',name:'Create invoice',nameAr:'أنشئ الفاتورة',kind:'connector',connector:'xero',
    desc:'Needs the customer tax ID. Fails loudly if it is missing.',descAr:'محتاج الرقم الضريبي للعميل. بيفشل بوضوح لو مش موجود.'},
   {id:'s3',name:'Notify warehouse',nameAr:'بلّغ المخزن',kind:'connector',connector:'slack',
    desc:'Posts the pick list to the warehouse channel.',descAr:'بيبعت قائمة التجهيز على شانل المخزن.'},
   {id:'s4',name:'Email the customer',nameAr:'ابعت للعميل إيميل',kind:'connector',connector:'gmail',
    desc:'Sends the confirmation with the invoice attached.',descAr:'بيبعت التأكيد ومعه الفاتورة.'},
   {id:'s5',name:'Log the row',nameAr:'سجّل الصف',kind:'connector',connector:'sheets',
    desc:'Appends one row to the orders sheet.',descAr:'بيضيف صف على شيت الأوردرات.'}
  ]},
 {id:'w2',name:'Lead to CRM',nameAr:'من الفورم للـ CRM',
  desc:'A form submission becomes a clean contact, an owner and a welcome email.',
  descAr:'تسجيل في فورم بيتحول لجهة اتصال نظيفة، ومسؤول، وإيميل ترحيب.',
  trigger:{connector:'shopify',event:'Form submission',eventAr:'تسجيل في فورم'},
  steps:[
   {id:'t1',name:'Normalise phone',nameAr:'نظّف رقم التليفون',kind:'code',kindAr:'كود',
    desc:'Adds the country code and drops spaces.',descAr:'بيضيف كود الدولة وبيشيل المسافات.'},
   {id:'t2',name:'Create contact',nameAr:'أنشئ جهة الاتصال',kind:'connector',connector:'hubspot',
    desc:'Creates or updates the contact by email.',descAr:'بينشئ أو بيحدّث جهة الاتصال بالإيميل.'},
   {id:'t3',name:'Assign owner',nameAr:'حدّد المسؤول',kind:'code',kindAr:'كود',
    desc:'Round robin across the two account managers.',descAr:'توزيع بالتناوب على مسؤولي الحسابات.'},
   {id:'t4',name:'Welcome email',nameAr:'إيميل ترحيب',kind:'connector',connector:'gmail',
    desc:'Sends the welcome note from the account manager.',descAr:'بيبعت الترحيب من مسؤول الحساب.'}
  ]}
];
const PAYLOADS={
 good:{key:'good',label:'Order #1042 · complete',labelAr:'أوردر #١٠٤٢ · كامل',
  body:{order_id:'#1042',customer:'Delta Office Group',customer_ar:'مجموعة دلتا أوفيس',total:4850,currency:'EGP',tax_id:'310-482-991',items:3}},
 bad:{key:'bad',label:'Order #1043 · missing tax ID',labelAr:'أوردر #١٠٤٣ · بدون رقم ضريبي',
  body:{order_id:'#1043',customer:'Cairo Print House',customer_ar:'مطبعة القاهرة',total:1290,currency:'EGP',items:2}}
};
const LEADS={
 l1:{key:'l1',label:'Form · Sara Nabil',labelAr:'فورم · سارة نبيل',
  body:{name:'Sara Nabil',name_ar:'سارة نبيل',email:'sara@nilehotels.example',phone:'0100 555 1212',source:'pricing page'}}
};
/* two finished runs and one that stopped at the invoice step */
const RUNS=[
 {id:'r1',wf:'w1',payload:'good',started:'today 09:12',startedAr:'النهارده ٩:١٢',status:'ok',
  steps:[{id:'s1',status:'ok',ms:40},{id:'s2',status:'ok',ms:310},{id:'s3',status:'ok',ms:120},{id:'s4',status:'ok',ms:280},{id:'s5',status:'ok',ms:190}]},
 {id:'r2',wf:'w1',payload:'bad',started:'today 08:40',startedAr:'النهارده ٨:٤٠',status:'failed',failedAt:'s2',
  steps:[{id:'s1',status:'ok',ms:35},{id:'s2',status:'failed',ms:260,error:'Xero rejected the invoice: TaxId is required',
    errorAr:'زيرو رفض الفاتورة: الرقم الضريبي مطلوب'},
   {id:'s3',status:'skipped',ms:0},{id:'s4',status:'skipped',ms:0},{id:'s5',status:'skipped',ms:0}]},
 {id:'r3',wf:'w2',payload:'l1',started:'yesterday 17:05',startedAr:'إمبارح ٥:٠٥ م',status:'ok',
  steps:[{id:'t1',status:'ok',ms:20},{id:'t2',status:'ok',ms:240},{id:'t3',status:'ok',ms:15},{id:'t4',status:'ok',ms:300}]}
];
