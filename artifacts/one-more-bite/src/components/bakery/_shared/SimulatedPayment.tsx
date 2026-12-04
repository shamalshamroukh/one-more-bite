import {useEffect,useRef} from "react";
import {useLanguage} from "./language";
import {money} from "./data";
import "../_payment.css";
export function SimulatedPayment({total,onConfirm,onCancel}:{total:number;onConfirm:()=>void;onCancel:()=>void}){
 const {t}=useLanguage();const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const previous=document.activeElement;dialog.current?.showModal();return()=>{dialog.current?.close();if(previous instanceof HTMLElement)previous.focus()}},[]);
 return <dialog ref={dialog} className="omb-payment-dialog" aria-labelledby="omb-payment-title" onCancel={event=>{event.preventDefault();onCancel()}}>
  <div className="omb-eyebrow">{t("Online payment · simulated","الدفع الإلكتروني · محاكاة")}</div><h2 id="omb-payment-title">{t("One last little step.","خطوة أخيرة بسيطة.")}</h2>
  <p>{t("This simulates a successful online payment. No card information is required and no real money will be charged.","هذه محاكاة لعملية دفع إلكتروني ناجحة. لا تحتاج إلى بيانات بطاقة ولن يتم خصم أي مبلغ حقيقي.")}</p>
  <strong className="omb-simulated-total">{money(total)}</strong><div className="omb-payment-dialog-actions"><button type="button" className="omb-btn" onClick={onConfirm}>{t("Confirm simulated payment","تأكيد الدفع بالمحاكاة")}</button><button type="button" className="omb-btn outline" onClick={onCancel}>{t("Cancel","إلغاء")}</button></div>
 </dialog>;
}
