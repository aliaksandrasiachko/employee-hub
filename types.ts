export type Department={id:string;name_en:string;name_ru:string;description_en:string;description_ru:string;icon:string}
export type Article={id:string;title_en:string;title_ru:string;body_en?:string;body_ru?:string;published:boolean;updated_at:string}
export type Ticket={id:string;reference:number;subject:string;status:string;priority:string;created_at:string;department_id:string;requester_id?:string}
export type RequestType={id:string;department_id:string;name_en:string;name_ru:string}
