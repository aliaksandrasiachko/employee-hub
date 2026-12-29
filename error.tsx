'use client';
export default function ErrorPage({reset}:{error:Error;reset:()=>void}){return <main className="wrap"><div className="panel"><h1 className="heading">Unable to load / Не удалось загрузить</h1><p className="my-4 text-muted">Please try again. / Попробуйте ещё раз.</p><button className="btn" onClick={reset}>Retry / Повторить</button></div></main>}
