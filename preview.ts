import type { Department,Article,Ticket } from './types';
export const previewDepartments:Department[]=[
 ['housing','Housing & Relocation','Жильё и релокация','Accommodation, maintenance and moving support','Жильё, обслуживание и переезд'],
 ['accounting','Accounting & Payroll','Бухгалтерия и зарплата','Salary, reimbursements and payment questions','Зарплата, компенсации и выплаты'],
 ['hr','HR & People','HR и персонал','Employment, leave and personal documents','Трудоустройство, отпуска и документы'],
 ['it','IT Support','IT-поддержка','Equipment, accounts and technical assistance','Оборудование, доступы и техническая помощь'],
 ['visa','Visa & Immigration','Визы и миграция','Work permits, visas and legal documents','Разрешения на работу, визы и документы'],
 ['office','Office & Administration','Офис и администрация','Office access, supplies and workplace services','Доступы в офис, расходники и рабочие места'],
 ['learning','Learning & Development','Обучение и развитие','Training and professional growth','Обучение и профессиональный рост'],
 ['support','General Support','Общая поддержка','Help with other questions','Помощь по другим вопросам']
].map(([id,name_en,name_ru,description_en,description_ru])=>({id,icon:id,name_en,name_ru,description_en,description_ru}));
export const previewArticles:Article[]=[
 {id:'first-day',title_en:'Your first day',title_ru:'Ваш первый день',body_en:'Confirm your start time with HR. Meet your manager, collect equipment and activate your accounts. Review your onboarding checklist.',body_ru:'Уточните время выхода у HR. Познакомьтесь с руководителем, получите оборудование и активируйте аккаунты. Проверьте чек-лист онбординга.',published:true,updated_at:'2026-12-29'},
 {id:'accommodation',title_en:'How to request accommodation',title_ru:'Как запросить жильё',body_en:'Choose Housing & Relocation in the service catalog and describe your accommodation requirements.',body_ru:'Выберите «Жильё и релокация» в каталоге услуг и опишите ваши требования.',published:true,updated_at:'2026-12-29'},
 {id:'expenses',title_en:'How to submit an expense claim',title_ru:'Как запросить компенсацию расходов',body_en:'Choose Accounting & Payroll and describe your request. The finance team will confirm the applicable policy.',body_ru:'Выберите «Бухгалтерия и зарплата» и опишите запрос. Финансовый отдел уточнит действующие правила.',published:true,updated_at:'2026-12-29'}
];
export const previewTickets:Ticket[]=[
 {id:'housing',reference:1001,subject:'Accommodation for January',status:'in_progress',priority:'normal',created_at:'2026-12-29',department_id:'housing'},
 {id:'cert',reference:1002,subject:'Salary certificate',status:'open',priority:'normal',created_at:'2026-12-29',department_id:'accounting'},
 {id:'email',reference:1003,subject:'Corporate email access',status:'resolved',priority:'high',created_at:'2026-12-28',department_id:'it'}
];
