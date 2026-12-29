-- Execute ONLY as trusted DB administrator, after an invited/test Auth user exists.
-- Replace the placeholder UUID and choose a name/slug. Run once for a new company.
-- No actual company or employee data is included.
do $$
declare
 v_user uuid := '00000000-0000-0000-0000-000000000000';
 v_company uuid;
begin
 if not exists(select 1 from auth.users where id=v_user) then raise exception 'Replace v_user with the invited Auth user UUID'; end if;
 insert into public.companies(name,slug) values('Example Company','example-company') returning id into v_company;
 insert into public.memberships(company_id,user_id,role,display_name) values(v_company,v_user,'admin','Portal Administrator');
 insert into public.departments(company_id,name_en,name_ru,description_en,description_ru,icon,position) values
 (v_company,'Housing & Relocation','Жильё и релокация','Accommodation and relocation support','Жильё и помощь при переезде','housing',1),
 (v_company,'Accounting & Payroll','Бухгалтерия и зарплата','Salary, expenses and payments','Зарплата, расходы и выплаты','accounting',2),
 (v_company,'HR & People','HR и персонал','Employment, leave and personal documents','Трудоустройство, отпуска и документы','hr',3),
 (v_company,'IT Support','IT-поддержка','Equipment, accounts and technical help','Оборудование, доступы и техническая помощь','it',4),
 (v_company,'Visa & Immigration','Визы и миграция','Work permits, visas and documents','Разрешения на работу, визы и документы','visa',5),
 (v_company,'Office & Administration','Офис и администрация','Office access and workplace support','Пропуска и рабочие места','office',6),
 (v_company,'Learning & Development','Обучение и развитие','Training and professional development','Обучение и профессиональный рост','learning',7),
 (v_company,'General Support','Общая поддержка','Other questions','Прочие вопросы','support',8);
 insert into public.request_types(company_id,department_id,name_en,name_ru)
 select v_company,d.id,r.en,r.ru from public.departments d join (values
 ('housing','Accommodation request','Запрос жилья'),('housing','Maintenance issue','Ремонт и обслуживание'),('housing','Relocation assistance','Помощь в переезде'),
 ('accounting','Salary inquiry','Вопрос о зарплате'),('accounting','Expense reimbursement','Возмещение расходов'),('accounting','Salary certificate','Справка о зарплате'),
 ('hr','Leave request','Запрос отпуска'),('hr','Employment certificate','Справка с места работы'),('it','Access request','Запрос доступа'),('it','Equipment request','Запрос оборудования'),
 ('visa','Visa renewal','Продление визы'),('office','Office access','Доступ в офис'),('learning','Training request','Запрос обучения'),('support','General inquiry','Общий вопрос')
 ) as r(icon,en,ru) on r.icon=d.icon where d.company_id=v_company;
 insert into public.articles(company_id,title_en,title_ru,body_en,body_ru,published) values
 (v_company,'Getting started','Начало работы','This is sample content. Replace with approved company instructions before publishing.','Это пример. Замените утверждёнными инструкциями компании.',false);
 insert into public.onboarding_tasks(company_id,title_en,title_ru,stage,position) values
 (v_company,'Review welcome information','Ознакомиться с вводной информацией','before_day',1),
 (v_company,'Activate corporate accounts','Активировать корпоративные аккаунты','first_day',2),
 (v_company,'Meet your manager and team','Познакомиться с командой и руководителем','first_day',3);
 insert into public.onboarding_assignments(company_id,task_id,user_id)
 select v_company,id,v_user from public.onboarding_tasks where company_id=v_company;
end $$;
