import {initBetaFeedback} from './beta-feedback.js';
// DoWeo Events client. Uses the existing signed-in API client.
// UI_RELEASE: doweo-events-20261128-v3
export function initEvents({api,getTrackers,getUser}){
 initBetaFeedback({api,getUser});
 const css=document.createElement('style');
 css.textContent=`
 body.sqev-page-open .wrap > :not(#sqev-view){display:none!important}
 body.sqev-page-open .wrap{max-width:1500px!important;width:100%!important}
 #sqev-view{display:block;width:100%;position:relative;z-index:1;background:transparent;overflow:visible;padding:20px 8px 70px;color:#F3F8FC;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
 #sqev-view[hidden],#sqev-view [hidden]{display:none!important}
 #sqev-view .sqev-shell{max-width:1320px;margin:0 auto}
 #sqev-view *{box-sizing:border-box}
 #sqev-view .sqev-eyebrow{font-size:11px;font-weight:800;letter-spacing:.17em;text-transform:uppercase;color:#ABC6D7}
 #sqev-view h2{font-size:clamp(28px,3.2vw,39px);color:#F3F8FC;margin:4px 0 5px;letter-spacing:-.045em;line-height:1.14}
 #sqev-view h3{font-size:18px;margin:0 0 15px;color:#F3F8FC;letter-spacing:-.015em}
 #sqev-view .sqev-toolbar{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;padding:12px 0 25px}
 #sqev-view .sqev-subtitle{color:#ABC6D7;font-size:14px;margin:0}
 #sqev-view .sqev-toolbar-actions{display:flex;gap:9px;align-items:center}
 #sqev-view .sqev-box{border:1px solid color-mix(in srgb, #ABC6D7 24%, transparent);border-radius:19px;padding:24px;margin:0;background:linear-gradient(140deg,#102B40,#102B40);box-shadow:0 12px 30px color-mix(in srgb, #0A1B2E 12%, transparent)}
 #sqev-view .sqev-overview{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:24px}
 #sqev-view .sqev-stat{border:1px solid color-mix(in srgb, #ABC6D7 19%, transparent);background:#102B40;border-radius:16px;padding:20px}
 #sqev-view .sqev-stat strong{display:block;color:#F3F8FC;font-size:29px;font-weight:780;letter-spacing:-.045em;margin-top:5px}
 #sqev-view .sqev-stat span{font-size:12px;color:#ABC6D7;font-weight:600}
 #sqev-view .sqev-layout{display:grid;grid-template-columns:minmax(0,1fr);gap:20px}
 #sqev-view .sqev-headrow{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}
 #sqev-view .sqev-headrow h3{margin:0}
 #sqev-view .sqev-box p{line-height:1.5}
 #sqev-view label{display:grid;gap:7px;margin:10px 0;font-weight:650;font-size:12px;color:#ABC6D7}
 #sqev-view .sqev-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 16px}
 #sqev-view input,#sqev-view select,#sqev-view textarea{width:100%;min-width:0;background:#0A1B2E;color:#F3F8FC;border:1px solid #355E72;border-radius:11px;padding:12px 13px;font:inherit;min-height:44px;color-scheme:dark;outline:none}
 #sqev-view input:focus,#sqev-view select:focus,#sqev-view textarea:focus{border-color:#ABC6D7;box-shadow:0 0 0 3px color-mix(in srgb, #ABC6D7 12%, transparent)}
 #sqev-view textarea{resize:vertical}
 #sqev-view button{border:1px solid #355E72;border-radius:11px;padding:10px 16px;background:#173750;color:#F3F8FC;cursor:pointer;font-size:13px;font-weight:700;min-height:42px;transition:background .16s,border-color .16s}
 #sqev-view button:hover{background:#204158;border-color:#ABC6D7}
 #sqev-view button.sqev-primary{background:#ABC6D7;color:#0A1B2E;border-color:#ABC6D7}
 #sqev-view button.sqev-primary:hover{background:#ABC6D7}
 #sqev-view .sqev-muted{color:#ABC6D7}
 #sqev-view .sqev-item{border:1px solid color-mix(in srgb, #ABC6D7 22%, transparent);padding:18px 20px;border-radius:15px;background:#102B40}
 #sqev-view .sqev-item:hover{border-color:color-mix(in srgb, #ABC6D7 46%, transparent)}
 #sqev-view .sqev-events-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
 #sqev-view .sqev-item h4{font-size:19px;line-height:1.3;letter-spacing:-.025em;margin:10px 0 5px;color:#F3F8FC}
 #sqev-view .sqev-item p{margin:7px 0;color:#ABC6D7;font-size:13px}
 #sqev-view .sqev-pill{display:inline-flex;border:1px solid color-mix(in srgb, #ABC6D7 25%, transparent);color:#ABC6D7;background:color-mix(in srgb, #355E72 9%, transparent);border-radius:100px;padding:4px 9px;font-size:11px;font-weight:700}
 #sqev-view .sqev-event-date{color:#ABC6D7;font-weight:700;font-size:13px}
 #sqev-view .sqev-item-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:16px}
 #sqev-view .sqev-actions{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 22px}
 #sqev-view .sqev-details-grid{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(280px,.8fr);gap:18px;align-items:start}
 #sqev-view .sqev-details-grid>.sqev-box{min-width:0}
 #sqev-view .sqev-manage-wide{width:100%;margin-top:18px;min-width:0;min-height:190px}
 #sqev-view .sqev-section-title{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid color-mix(in srgb, #ABC6D7 15%, transparent)}
 #sqev-view .sqev-section-title h3{margin:0}
 #sqev-view .sqev-empty{border:1px dashed #355E72;border-radius:15px;text-align:center;padding:46px 20px;color:#ABC6D7}
 #sqev-view #sqev-message{min-height:20px;color:#ABC6D7;font-size:13px;margin:12px 0 0}
 #sqev-view .sqev-back{margin-bottom:14px}
 #sqev-view .sqev-detail-heading{padding:5px 0 22px}
 #sqev-view .sqev-details-grid .sqev-box{margin-bottom:18px}
 #sqev-view .sqev-event-meta{display:flex;gap:10px;flex-wrap:wrap;font-size:13px;color:#ABC6D7;margin-top:13px}
 #sqev-view .sqev-event-meta span{padding:8px 12px;border:1px solid color-mix(in srgb, #ABC6D7 23%, transparent);background:#102B40;border-radius:9px}
 #sqev-view .sqev-rsvp-button.active{background:#355E72;color:#102B40;border-color:#355E72}
 #sqev-view .sqev-new-expense{border-color:#355E72;background:linear-gradient(135deg,#102B40,#102B40)}
 #sqev-view .sqev-new-expense>summary{background:#355E72;color:#102B40;font-size:15px;font-weight:800;min-height:52px;display:flex;align-items:center;justify-content:space-between;gap:8px}
 #sqev-view .sqev-new-expense>summary:after{content:'+';font-size:23px;color:#102B40;line-height:1}
 #sqev-view .sqev-new-expense[open]>summary:after{content:'−'}
 #sqev-view .sqev-new-expense>form{padding:15px}
 #sqev-view .sqev-new-expense button[type=submit]{width:100%;min-height:48px;margin-top:10px}

 body.sqev-page-open{background:linear-gradient(125deg,#0A1B2E,#102B40 65%,#0A1B2E)!important}
 #sqev-view .sqev-hero{border-radius:22px;background:linear-gradient(120deg,#173750,#102B40);background-size:cover;background-position:center;min-height:190px;display:flex;align-items:flex-end;position:relative;overflow:hidden;margin-bottom:20px;border:1px solid color-mix(in srgb, #ABC6D7 30%, transparent)}
 #sqev-view .sqev-hero:before{content:'';position:absolute;inset:0;background:linear-gradient(0deg,color-mix(in srgb, #0A1B2E 96%, transparent),color-mix(in srgb, #0A1B2E 12%, transparent))}
 #sqev-view .sqev-hero-content{position:relative;z-index:1;padding:28px;width:100%}
 #sqev-view .sqev-hero h2{font-size:clamp(32px,4vw,48px)}
 #sqev-view .sqev-hero .sqev-subtitle{color:#F3F8FC}
 #sqev-view .sqev-timeline{border-left:2px solid #355E72;padding-left:22px;margin-left:8px;display:grid;gap:12px}
 #sqev-view .sqev-timeline .sqev-item{position:relative}
 #sqev-view .sqev-timeline .sqev-item:before{content:'';width:11px;height:11px;background:#ABC6D7;border-radius:50%;position:absolute;left:-29px;top:21px}
 #sqev-view .sqev-guest-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:9px}
 #sqev-view .sqev-guest{display:flex;align-items:center;gap:9px;background:#102B40;border:1px solid #355E72;padding:10px;border-radius:12px;font-size:12px}
 #sqev-view .sqev-avatar{width:31px;height:31px;border-radius:50%;background:#355E72;display:grid;place-items:center;font-weight:800;flex:none}
 #sqev-view .sqev-guest small{display:block;color:#ABC6D7}
 #sqev-view .sqev-task{display:flex;gap:10px;align-items:center;justify-content:space-between;border-bottom:1px solid #355E72;padding:11px 0}
 #sqev-view .sqev-task input[type=checkbox]{width:20px;min-height:20px;flex:none;cursor:pointer}
 #sqev-view .sqev-task-main{flex:1;min-width:0}
 #sqev-view .sqev-task.done .sqev-task-main{text-decoration:line-through;opacity:.64}
 #sqev-view .sqev-small-actions{display:flex;gap:7px;flex-wrap:wrap}
 #sqev-view .sqev-metric{font-size:24px;font-weight:800;color:#ABC6D7;margin:5px 0}
 #sqev-view .sqev-box+.sqev-box{margin-top:16px}
 @media(max-width:680px){#sqev-view .sqev-hero{min-height:165px}#sqev-view .sqev-hero-content{padding:20px}}

 /* Mobile-first Events: compact navigation, stacked cards, usable forms and native-safe controls */
 #sqev-view .sqev-mobile-sections{display:none}
 #sqev-view .sqev-collapsible{margin-top:14px;border:1px solid #355E72;background:#102B40;border-radius:13px;overflow:hidden}
 #sqev-view .sqev-collapsible>summary{padding:14px 16px;font-weight:750;color:#ABC6D7;cursor:pointer;list-style:none}
 #sqev-view .sqev-collapsible>summary::-webkit-details-marker{display:none}
 #sqev-view .sqev-collapsible>summary:after{content:'＋';float:right}
 #sqev-view .sqev-collapsible[open]>summary:after{content:'−'}
 #sqev-view .sqev-collapsible>form{padding:0 14px 15px}
 #sqev-view .sqev-status{position:sticky;bottom:calc(env(safe-area-inset-bottom) + 12px);z-index:15;background:#173750;color:#F3F8FC;border:1px solid #ABC6D7;border-radius:12px;padding:12px;box-shadow:0 8px 25px color-mix(in srgb, #0A1B2E 53.3%, transparent)}
 #sqev-view .sqev-status:empty{display:none}
 #sqev-view button:disabled{opacity:.55;cursor:wait}
 @media(max-width:900px){
  body.sqev-page-open{overflow-x:hidden!important}
  #sqev-view{padding:10px 10px calc(95px + env(safe-area-inset-bottom));width:100%;min-width:0}
  #sqev-view .sqev-shell{width:100%;max-width:100%;min-width:0}
  #sqev-view .sqev-toolbar{padding:8px 0 15px;align-items:flex-start}
  #sqev-view .sqev-toolbar h2{font-size:28px}
  #sqev-view .sqev-toolbar-actions{width:auto}
  #sqev-view .sqev-toolbar-actions button{min-height:44px;padding:9px 12px}
  #sqev-view .sqev-overview{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:15px}
  #sqev-view .sqev-stat{padding:12px 9px}
  #sqev-view .sqev-stat strong{font-size:23px}
  #sqev-view .sqev-stat span{font-size:11px}
  #sqev-view .sqev-events-grid,#sqev-view .sqev-details-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
  #sqev-view .sqev-hero{min-height:150px;border-radius:17px;margin-bottom:12px}
  #sqev-view .sqev-hero-content{padding:18px}
  #sqev-view .sqev-hero h2{font-size:clamp(26px,7vw,36px);overflow-wrap:anywhere}
  #sqev-view .sqev-event-meta{gap:7px}
  #sqev-view .sqev-event-meta span{font-size:12px;padding:8px}
  #sqev-view .sqev-box{padding:16px;border-radius:15px;overflow:hidden}
  #sqev-view .sqev-details-grid .sqev-box{margin:0}
  #sqev-view .sqev-details-grid>div{display:contents}
  #sqev-view .sqev-details-grid .sqev-box,#sqev-view .sqev-manage-wide{width:100%;min-width:0;margin:0;min-height:0}
  #sqev-view .sqev-grid{grid-template-columns:minmax(0,1fr)}
  #sqev-view input,#sqev-view textarea,#sqev-view select{font-size:16px;max-width:100%}
  #sqev-view .sqev-actions button{flex:1 1 auto;min-width:0;min-height:44px}
  #sqev-view .sqev-item{padding:13px}
  #sqev-view .sqev-task{align-items:flex-start}
  #sqev-view .sqev-guest-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  #sqev-view .sqev-mobile-sections{display:flex;overflow-x:auto;gap:8px;scrollbar-width:none;-webkit-overflow-scrolling:touch;margin:5px 0 14px;padding-bottom:4px}
  #sqev-view .sqev-mobile-sections button{flex:0 0 auto;white-space:nowrap;padding:9px 14px;min-height:43px;border-radius:12px}
  #sqev-view .sqev-mobile-sections button.active{background:#ABC6D7;color:#0A1B2E;border-color:#ABC6D7}
  #sqev-view .sqev-details-grid .sqev-box[data-ev-section],#sqev-view .sqev-manage-wide[data-ev-section]{display:none}
  #sqev-view .sqev-details-grid .sqev-box[data-ev-section].sqev-show,#sqev-view .sqev-manage-wide[data-ev-section].sqev-show{display:block}
  #sqev-view .sqev-form-actions button,#sqev-view .sqev-collapsible button[type=submit]{width:100%;min-height:46px}
 }
 #sqev-view .sqev-form-actions{display:flex;justify-content:flex-end;margin-top:16px}
 @media(max-width:980px){#sqev-view .sqev-details-grid{grid-template-columns:1fr}}
 @media(max-width:680px){#sqev-view{padding:14px 0 95px}#sqev-view .sqev-toolbar{padding:6px 0 18px}#sqev-view .sqev-box{padding:17px;border-radius:15px}#sqev-view .sqev-overview{gap:8px}#sqev-view .sqev-stat{padding:12px}#sqev-view .sqev-stat strong{font-size:22px}#sqev-view .sqev-stat span{font-size:11px}#sqev-view .sqev-events-grid,#sqev-view .sqev-grid{grid-template-columns:1fr}#sqev-view .sqev-item{padding:16px}#sqev-view .sqev-toolbar-actions{width:100%}#sqev-view .sqev-toolbar-actions button{flex:1}}

 @media(max-width:900px){
  #sqev-view .sqev-mobile-sections{position:sticky;top:0;z-index:20;background:#0A1B2E;padding:10px 4px;border-radius:12px;margin:0 0 14px;box-shadow:0 8px 20px color-mix(in srgb, #0A1B2E 26.7%, transparent)}
  #sqev-view .sqev-mobile-sections button{font-size:13px}
  #sqev-view .sqev-details-grid{display:block}
  #sqev-view .sqev-details-grid .sqev-box[data-ev-section]:not(.sqev-show),#sqev-view .sqev-manage-wide[data-ev-section]:not(.sqev-show){display:none!important}
  #sqev-view .sqev-details-grid .sqev-box[data-ev-section].sqev-show,#sqev-view .sqev-manage-wide[data-ev-section].sqev-show{display:block!important;margin-bottom:12px}
  #sqev-view .sqev-guest-grid{grid-template-columns:minmax(0,1fr)}
  #sqev-view .sqev-task button{flex:none}
  #sqev-view .sqev-toolbar-actions{display:flex;flex-wrap:wrap}
  #sqev-view .sqev-toolbar-actions button{flex:1}
  #sqev-view .sqev-status{position:sticky;bottom:calc(75px + env(safe-area-inset-bottom));z-index:25}
 }

 /* Events redesign: scoped to Events; native modal is in the browser top layer. */
 #sqev-view .sqev-toolbar{padding:12px 0 20px;flex-wrap:nowrap;align-items:center}
 #sqev-view .sqev-toolbar>div:first-child{min-width:0}
 #sqev-view .sqev-toolbar .sqev-eyebrow{display:none}
 #sqev-view .sqev-toolbar-actions{width:auto;flex:none;flex-wrap:nowrap}
 #sqev-view button.sqev-primary,#sqev-view button.sqev-primary:hover{background:#60F1AD;color:#0A1B2E;border-color:#60F1AD}
 #sqev-view #sqev-dashboard .sqev-overview{display:none}
 #sqev-view .sqev-feed{padding:0;border:0;background:transparent;box-shadow:none;overflow:visible}
 #sqev-view .sqev-filters{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 15px}
 #sqev-view .sqev-filters button{border:0;background:transparent;color:#F3F8FC;border-radius:24px;font-weight:650;white-space:nowrap}
 #sqev-view .sqev-filters button[aria-pressed=true]{background:#60F1AD;color:#0A1B2E}
 #sqev-view .sqev-searchrow{display:flex;gap:10px;margin-bottom:24px;align-items:center}
 #sqev-view .sqev-searchrow input{background:#102B40}
 #sqev-view .sqev-searchrow select{width:auto;max-width:42%;background:#102B40}
 #sqev-view .sqev-calendar-toggle{color:#60F1AD;background:transparent;border:0;white-space:nowrap;padding:7px}
 #sqev-view .sqev-calendar-panel{background:#102B40;border:1px solid #355E72;padding:14px;border-radius:12px;margin-bottom:16px}
 #sqev-view .sqev-calendar-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
 #sqev-view .sqev-calendar-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center}
 #sqev-view .sqev-calendar-grid button{min-width:0;padding:4px;min-height:38px;background:transparent;border-color:transparent}
 #sqev-view .sqev-calendar-grid button[data-has-events=true]{border-color:#355E72;background:#173750}
 #sqev-view .sqev-calendar-grid button[aria-pressed=true]{background:#60F1AD;color:#0A1B2E}
 #sqev-view .sqev-calendar-grid span{font-size:11px;color:#ABC6D7}
 #sqev-view .sqev-event-card{padding:0;display:grid;grid-template-columns:minmax(105px,36%) minmax(0,1fr);min-height:145px;overflow:hidden;position:relative;gap:0;background:#102B40;border-color:#355E72}
 #sqev-view .sqev-cover{min-height:100%;position:relative;display:grid;place-items:center;background:#173750;color:#ABC6D7;overflow:hidden}
 #sqev-view .sqev-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
 #sqev-view .sqev-cover-symbol{font-size:36px;line-height:1}
 #sqev-view .sqev-date-tile{position:absolute;top:10px;left:10px;background:#F3F8FC;color:#0A1B2E;border-radius:7px;padding:5px 9px;display:grid;text-align:center;line-height:1.05;z-index:1}
 #sqev-view .sqev-date-tile small{font-size:10px;font-weight:700;text-transform:uppercase}
 #sqev-view .sqev-date-tile strong{font-size:22px}
 #sqev-view .sqev-card-copy{padding:12px 14px;display:flex;flex-direction:column;gap:5px;min-width:0;text-align:left}
 #sqev-view .sqev-card-copy h4{margin:0;font-size:18px;padding-right:26px;overflow-wrap:anywhere}
 #sqev-view .sqev-card-copy p{margin:0;overflow-wrap:anywhere;line-height:1.35}
 #sqev-view .sqev-card-copy .sqev-open-card{background:transparent;border:0;padding:0;text-align:left;min-height:0;font-size:inherit;color:inherit;display:block}
 #sqev-view .sqev-card-copy .sqev-open-card:after{content:'';position:absolute;inset:0}
 #sqev-view .sqev-save{position:absolute;right:5px;top:5px;z-index:2;background:transparent;border:0;min-height:40px;min-width:40px;padding:6px;color:#F3F8FC}
 #sqev-view .sqev-save[aria-pressed=true]{color:#60F1AD}
 #sqev-view .sqev-save svg{width:19px;height:23px;fill:none;stroke:currentColor;stroke-width:1.7}
 #sqev-view .sqev-save[aria-pressed=true] svg{fill:currentColor}
 #sqev-view #sqev-create-box{position:fixed!important;inset:0!important;margin:auto!important;width:min(620px,calc(100vw - 32px));max-width:620px;max-height:calc(100dvh - 32px);padding:0!important;overflow:auto!important;border:1px solid #355E72;border-radius:18px;background:#F3F8FC!important;color:#0A1B2E!important;box-shadow:0 20px 70px #0A1B2E80;z-index:100000;overscroll-behavior:contain}
 #sqev-view #sqev-create-box:not([open]){display:none!important}
 #sqev-view #sqev-create-box::backdrop{background:#0A1B2Eaa}
 #sqev-view #sqev-create-box .sqev-dialog-head{display:flex;gap:12px;align-items:flex-start;padding:22px 22px 12px}
 #sqev-view #sqev-create-box .sqev-dialog-head img{width:42px;height:42px;border-radius:10px;object-fit:contain;flex:none}
 #sqev-view #sqev-create-box h3{color:#0A1B2E!important;font-size:23px;margin:0 0 3px}
 #sqev-view #sqev-create-box .sqev-dialog-head p{color:#355E72;margin:0;font-size:13px}
 #sqev-view #sqev-create-box .sqev-dialog-head button{margin-left:auto;flex:none;background:transparent;color:#0A1B2E;border:0;padding:4px;min-width:40px;min-height:40px;font-size:23px}
 #sqev-view #sqev-form{padding:0 22px 20px}
 #sqev-view #sqev-form label{color:#0A1B2E!important;font-size:13px;margin:10px 0;font-weight:650}
 #sqev-view #sqev-form input,#sqev-view #sqev-form select,#sqev-view #sqev-form textarea{background:#F3F8FC!important;color:#0A1B2E!important;border:1px solid #ABC6D7!important;color-scheme:light;min-height:44px;border-radius:9px}
 #sqev-view #sqev-form input::placeholder,#sqev-view #sqev-form textarea::placeholder{color:#355E72;opacity:1}
 #sqev-view #sqev-form .sqev-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px}
 #sqev-view #sqev-form .sqev-cover-field{border:1px dashed #355E72;border-radius:10px;padding:12px;background:#F3F8FC}
 #sqev-view #sqev-form .sqev-cover-field small,#sqev-view #sqev-form .sqev-help{font-size:12px;color:#355E72;font-weight:400}
 #sqev-view #sqev-form .sqev-form-actions{display:grid;grid-template-columns:1fr 1.4fr;gap:10px;margin-top:15px}
 #sqev-view #sqev-form .sqev-secondary{background:#F3F8FC;color:#0A1B2E;border-color:#ABC6D7}
 #sqev-view #sqev-form .sqev-form-actions button{width:100%;min-height:46px}
 #sqev-view #sqev-form-status{color:#0A1B2E;font-size:13px;margin:8px 0}
 #sqev-view #sqev-form-status:empty{display:none}
 body:has(#sqev-create-box[open]){overflow:hidden!important}
 @media(max-width:680px){
 #sqev-view .sqev-toolbar{gap:8px;align-items:flex-start}
 #sqev-view .sqev-toolbar h2{font-size:31px}
 #sqev-view .sqev-toolbar .sqev-subtitle{font-size:12px}
 #sqev-view .sqev-toolbar-actions{gap:4px}
 #sqev-view .sqev-toolbar-actions #sqev-back-home{display:none}
 #sqev-view .sqev-toolbar-actions button{flex:none;min-width:0;padding:8px 10px;font-size:12px}
 #sqev-view .sqev-filters{flex-wrap:nowrap;overflow-x:auto;gap:2px;scrollbar-width:none}
 #sqev-view .sqev-filters button{flex:1 0 auto;padding:8px 12px;font-size:12px}
 #sqev-view .sqev-searchrow{margin-bottom:18px;gap:7px}
 #sqev-view .sqev-searchrow select{font-size:13px}
 #sqev-view .sqev-event-card{grid-template-columns:minmax(96px,37%) minmax(0,1fr);min-height:135px}
 #sqev-view .sqev-card-copy{padding:12px 10px;gap:5px}
 #sqev-view .sqev-card-copy h4{font-size:16px}
 #sqev-view .sqev-card-copy p{font-size:12px}
 #sqev-view #sqev-create-box{inset:auto 0 0!important;margin:0!important;width:100vw;max-width:100vw;max-height:calc(100dvh - 28px);border-radius:19px 19px 0 0;border-bottom:0;padding-bottom:env(safe-area-inset-bottom)!important}
 #sqev-view #sqev-create-box .sqev-dialog-head{padding:18px 16px 8px}
 #sqev-view #sqev-form{padding:0 16px 16px}
 #sqev-view #sqev-form input,#sqev-view #sqev-form select,#sqev-view #sqev-form textarea{font-size:16px}
 #sqev-view #sqev-form .sqev-grid{grid-template-columns:minmax(0,1fr)}
 }
 `
 css.textContent+=`
 #sqev-view .sqev-detail-nav{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
 #sqev-view .sqev-detail-nav .sqev-back{margin:0}
 #sqev-view #sqev-manage-gear{width:44px;height:44px;min-width:44px;padding:8px;display:grid;place-items:center;background:#102B40;color:#F3F8FC;border:1px solid #355E72}
 #sqev-view #sqev-manage-gear[aria-pressed=true]{background:#60F1AD;color:#0A1B2E;border-color:#60F1AD}
 #sqev-view #sqev-manage-gear[hidden]{display:none!important}
 #sqev-view .sqev-manage-wide{padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important;min-height:0}
 #sqev-view .sqev-manage-wide .sqev-section-title{border:0;margin:0;padding:0 0 8px}
 #sqev-view .sqev-manage-wide .sqev-actions{display:grid;grid-template-columns:1fr;gap:8px;margin:12px 0 0}
 #sqev-view .sqev-manage-wide .sqev-actions button{text-align:left;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:58px;padding:12px 16px;background:#102B40;color:#F3F8FC;border:1px solid #355E72;border-radius:10px}
 #sqev-view .sqev-manage-wide .sqev-actions button small{display:block;font-size:12px;font-weight:400;color:#ABC6D7}
 #sqev-view .sqev-mobile-sections button.active{background:#60F1AD;color:#0A1B2E;border-color:#60F1AD}
 `;
 css.textContent+=`
 @layer dwNightShell {
 @media(max-width:680px){
  body.sqev-page-open #sqev-view{box-sizing:border-box;width:100%!important;min-width:0;padding:12px 12px calc(100px + env(safe-area-inset-bottom))!important}
  #sqev-view .sqev-shell .sqev-toolbar{display:grid!important;grid-template-columns:minmax(0,1fr);gap:12px!important;margin-bottom:12px;padding:16px!important}
  #sqev-view .sqev-toolbar .sqev-toolbar-actions{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px;width:100%}
  #sqev-view .sqev-toolbar-actions #sqev-back-home{display:block!important}
  #sqev-view .sqev-toolbar-actions button,#sqev-view .sqev-filters button,#sqev-view .sqev-save{min-height:44px!important}
  #sqev-view .sqev-shell .sqev-feed{padding:14px!important}
  #sqev-view .sqev-feed .sqev-filters{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));width:100%;gap:3px;overflow:visible}
  #sqev-view .sqev-feed .sqev-filters button{min-width:0;padding:5px 2px!important;white-space:normal;line-height:1.2;border-radius:999px!important}
  #sqev-view .sqev-headrow{flex-wrap:wrap;gap:6px}
  #sqev-view .sqev-events-grid{grid-template-columns:minmax(0,1fr)!important}
  #sqev-view .sqev-event-card{grid-template-columns:clamp(64px,19vw,108px) minmax(0,1fr)!important;padding:0!important}
  #sqev-view .sqev-card-copy h4{padding-right:34px!important}
  #sqev-view .sqev-date-tile :is(small,strong){color:#102838!important;-webkit-text-fill-color:currentColor!important}
  #sqev-view .sqev-date-tile{background:#d8f5ea!important}
  #sqev-view .sqev-calendar-grid{grid-template-columns:repeat(7,minmax(0,1fr))!important;gap:2px}
  #sqev-view .sqev-calendar-grid button{min-width:0!important;padding-inline:0!important}
 }
 }`;
 document.head.append(css);
 const modalPageStyle=document.createElement('style');
 modalPageStyle.textContent='body.sqev-creating-event{overflow:hidden!important}body.sqev-creating-event .sq-mobile-nav{visibility:hidden!important}';
 document.head.append(modalPageStyle);
 const panel=document.createElement('section');
 panel.id='sqev-view';panel.hidden=true;
 panel.innerHTML=`<div class="sqev-shell">
 <div class="sqev-toolbar"><div><span class="sqev-eyebrow">DOWEO / EVENT PLANNING</span><h2>Events</h2><p class="sqev-subtitle">Plan, share, and split expenses together.</p></div>
 <div class="sqev-toolbar-actions"><button type="button" id="sqev-back-home">← Home</button><button type="button" class="sqev-primary" id="sqev-create-toggle">+ Create Event</button></div></div>
 <div id="sqev-dashboard">
 <div class="sqev-overview"><div class="sqev-stat"><span>Total events</span><strong id="sqev-total">0</strong></div><div class="sqev-stat"><span>Upcoming</span><strong id="sqev-upcoming">0</strong></div><div class="sqev-stat"><span>Past events</span><strong id="sqev-past">0</strong></div></div>
 <div class="sqev-layout">
 <dialog id="sqev-create-box" aria-labelledby="sqev-create-title">
 <div class="sqev-dialog-head"><img src="/images/logo.png" alt=""><div><h3 id="sqev-create-title">Create New Event</h3><p>Bring people together, plan the details, and easily split expenses with DoWeo.</p></div><button type="button" id="sqev-cancel-create" aria-label="Close popup" autofocus>×</button></div>
 <form id="sqev-form"><div class="sqev-form-body">
 <label>Event title <input name="title" maxlength="120" required placeholder="Brunch with friends"></label>
 <label>Description<textarea name="description" rows="3" maxlength="2000" placeholder="Tell people what this event is about..."></textarea></label>
 <fieldset><legend>Starts</legend><div class="sqev-date-row"><label>Date<input type="date" name="start_date" required></label><label>Time<input type="time" name="start_time" required></label></div></fieldset>
 <fieldset><legend>Ends</legend><div class="sqev-date-row"><label>Date<input type="date" name="end_date" required></label><label>Time<input type="time" name="end_time" required></label></div></fieldset>
 <input type="hidden" name="starts"><input type="hidden" name="ends">
 <label>Location<input name="location" maxlength="300" placeholder="The Riverside Bistro, New York"></label>
 <label id="sqev-tracker-field">Attach to tracker<select name="tracker_id" required></select><small class="sqev-help">Shared expenses and invitations use this tracker.</small></label>
 <section class="sqev-photo-section" aria-label="Event image"><strong>Event photo <small>(optional)</small></strong><input name="cover_url" type="hidden"><img id="sqev-photo-preview" alt="Selected event cover" hidden><label class="sqev-photo-pick"><span>＋ Choose photo</span><small>Camera roll or files</small><input name="cover_file" type="file" accept="image/*" aria-label="Choose event photo"></label><button type="button" id="sqev-remove-photo" hidden>Remove photo</button><small id="sqev-photo-status" role="status"></small></section>
 </div><div class="sqev-form-footer"><p id="sqev-form-status" role="alert"></p>
 <div class="sqev-form-actions"><button class="sqev-secondary" type="button" id="sqev-form-cancel">Cancel</button><button class="sqev-primary" type="submit">Create Event</button></div></div></form></dialog>
 <div class="sqev-box sqev-feed"><section class="dw-event-week" aria-label="Weekly calendar"><div class="dw-event-week-head"><button type="button" id="dw-event-month" aria-label="Open full calendar"></button><div><button type="button" id="dw-event-prev" aria-label="Previous week">‹</button><button type="button" id="dw-event-next" aria-label="Next week">›</button></div></div><div id="dw-event-days"></div></section>
 <div class="sqev-filters" aria-label="Filter events"><button type="button" data-filter="all" aria-pressed="true">All Events</button><button type="button" data-filter="mine" aria-pressed="false">My Events</button><button type="button" data-filter="going" aria-pressed="false">Going</button><button type="button" data-filter="past" aria-pressed="false">Past</button></div>
 <div class="sqev-searchrow"><input id="sqev-search" type="search" aria-label="Search events" placeholder="Search events..."><select id="sqev-tracker-filter" aria-label="Filter by tracker"><option value="">All trackers</option></select><select id="dw-event-period" aria-label="Date range"><option value="">Any date</option><option value="month">This month</option></select><select id="dw-event-attendance" aria-label="Attendance"><option value="">All attendees</option><option value="going">I am going</option><option value="notgoing">Not going</option></select></div>
 <button type="button" class="dw-event-summary" id="dw-event-summary"><span aria-hidden="true">▦</span><span><strong id="dw-event-summary-month">This month</strong><small id="dw-event-summary-count"></small></span><span aria-hidden="true">›</span></button><div class="sqev-headrow"><h3 id="sqev-feed-title">Upcoming Events</h3><button type="button" id="sqev-calendar-toggle" class="sqev-calendar-toggle" aria-expanded="false">▦ View Calendar</button></div>
 <div id="sqev-calendar" class="sqev-calendar-panel" hidden><div class="sqev-calendar-head"><button type="button" id="sqev-prev-month" aria-label="Previous month">‹</button><strong id="sqev-month"></strong><button type="button" id="sqev-next-month" aria-label="Next month">›</button></div><div id="sqev-calendar-grid" class="sqev-calendar-grid"></div><button type="button" id="sqev-clear-date">Clear date filter</button></div>
 <span class="sqev-muted" id="sqev-count"></span><div id="sqev-list" class="sqev-events-grid"></div></div>
 </div></div>
 <div id="sqev-details-page" hidden>
 <div class="sqev-detail-nav"><button type="button" id="sqev-back-events" class="sqev-back">← All events</button><button type="button" id="sqev-manage-gear" aria-label="Manage event" title="Manage event" hidden><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="m19.4 15 .6 1.1-1.9 1.9-1.2-.6-1.5.8-.4 1.3h-2.7l-.4-1.3-1.5-.8-1.2.6-1.9-1.9.6-1.2-.8-1.5-1.3-.4v-2.7l1.3-.4.8-1.5-.6-1.2 1.9-1.9 1.2.6 1.5-.8.4-1.3h2.7l.4 1.3 1.5.8 1.2-.6 1.9 1.9-.6 1.2.8 1.5 1.3.4v2.7l-1.3.4-.8 1.5Z" transform="translate(-1.5 0)"/></svg></button></div>
 <div id="sqev-mobile-sections" class="sqev-mobile-sections" aria-label="Event sections"></div><div id="sqev-details"></div>
 </div><p id="sqev-message" role="status" aria-live="polite"></p>
 </div>`;
 (document.querySelector('.wrap')||document.body).append(panel);

 const modalHost=document.createElement('div');
 modalHost.id='sqev-create-host';
 const modalRoot=modalHost.attachShadow({mode:'open'});
 const modalStyle=document.createElement('style');
 modalStyle.textContent=`
 :host{all:initial;display:block}
 #sqev-create-box{box-sizing:border-box;position:fixed;inset:0;margin:auto;padding:0;border:1px solid #ABC6D7;border-radius:18px;width:min(600px,calc(100vw - 32px));max-width:calc(100vw - 32px);max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);background:#F3F8FC;color:#0A1B2E;font:400 14px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;box-shadow:0 20px 64px #0A1B2E66;overflow:hidden;isolation:isolate;color-scheme:light}
 #sqev-create-box[open]{display:flex;flex-direction:column}
 #sqev-create-box:not([open]){display:none}
 #sqev-create-box::backdrop{background:#0A1B2Ebb}
 *,*::before,*::after{box-sizing:border-box}
 .sqev-dialog-head{flex:none;display:flex;align-items:flex-start;gap:12px;padding:20px 22px 16px;border-bottom:1px solid #ABC6D7;background:#F3F8FC}
 .sqev-dialog-head img{width:40px;height:40px;object-fit:contain;border-radius:9px;flex:none}
 .sqev-dialog-head>div{min-width:0;flex:1}
 h3{font-size:22px;line-height:1.2;letter-spacing:-.025em;margin:0 0 4px;font-weight:750}
 .sqev-dialog-head p{font-size:13px;line-height:1.4;color:#355E72;margin:0}
 button{font-family:inherit;font-size:14px;font-weight:650;cursor:pointer;border-radius:9px;min-height:44px;border:1px solid #ABC6D7;padding:10px 14px;color:#0A1B2E;background:#F3F8FC;touch-action:manipulation}
 button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:2px solid #355E72;outline-offset:2px}
 button:disabled{opacity:.55;cursor:wait}
 #sqev-cancel-create{flex:none;padding:0;width:44px;height:44px;border:0;font-size:26px;font-weight:400;line-height:1;background:transparent}
 #sqev-form{margin:0;padding:0;display:flex;flex-direction:column;flex:1 1 auto;min-height:0;min-width:0;overflow:hidden}
 .sqev-form-body{flex:1 1 auto;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:16px 22px;display:grid;align-content:start;gap:15px}
 label{display:grid;gap:6px;min-width:0;margin:0;font-size:13px;font-weight:650;color:#0A1B2E}
 input,select,textarea{display:block;box-sizing:border-box;width:100%;max-width:100%;min-width:0;margin:0;padding:10px 12px;min-height:44px;border:1px solid #ABC6D7;border-radius:9px;background:#F3F8FC;color:#0A1B2E;color-scheme:light;font:400 16px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
 input[type=date],input[type=time]{appearance:none;-webkit-appearance:none;min-inline-size:0;max-inline-size:100%;text-align:left;overflow:hidden}
 input::-webkit-date-and-time-value{text-align:left;min-height:1.3em}
 input[type=hidden]{display:none}
 textarea{resize:vertical;min-height:84px}
 input::placeholder,textarea::placeholder{color:#355E72;opacity:1}
 fieldset{min-width:0;border:0;margin:0;padding:0}
 legend{padding:0;margin:0 0 7px;font-size:13px;font-weight:700}
 .sqev-date-row{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:10px;min-width:0}
 .sqev-date-row label{font-size:12px;color:#355E72}
 small{font-size:12px;font-weight:400;color:#355E72;line-height:1.4}
 .sqev-cover-field{border:1px dashed #355E72;border-radius:10px;padding:12px}
 .sqev-form-footer{flex:none;min-width:0;padding:12px 22px 16px;border-top:1px solid #ABC6D7;background:#F3F8FC}
 .sqev-form-actions{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:10px}
 .sqev-form-actions button{width:100%;min-width:0}
 .sqev-primary{background:#60F1AD;border-color:#60F1AD}
 #sqev-form-status{color:#0A1B2E;font-size:13px;margin:0 0 8px;overflow-wrap:anywhere}
 #sqev-form-status:empty{display:none}
 @media(max-width:900px){
 #sqev-create-box{inset:0;margin:0;width:100%;max-width:100%;height:100vh;height:100dvh;max-height:none;border:0;border-radius:0;box-shadow:none}
 .sqev-dialog-head{padding:calc(12px + env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) 12px max(16px,env(safe-area-inset-left,0px));gap:10px}
 .sqev-dialog-head img{width:36px;height:36px}
 h3{font-size:21px}
 .sqev-dialog-head p{font-size:12px}
 .sqev-form-body{padding:16px max(16px,env(safe-area-inset-right,0px)) 20px max(16px,env(safe-area-inset-left,0px))}
 .sqev-form-footer{padding:12px max(16px,env(safe-area-inset-right,0px)) calc(12px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))}
 }
 @media(max-width:350px){.sqev-date-row{grid-template-columns:minmax(0,1fr)}}

 /* Single opaque navy surface; controls use only a subtle lighter tint. */
 #sqev-create-box{background:#102B40;color:#F3F8FC;border-color:#355E72;color-scheme:dark}
 .sqev-dialog-head,.sqev-form-footer{background:#102B40;border-color:#355E72}
 .sqev-dialog-head p,small,.sqev-date-row label{color:#ABC6D7}
 label,#sqev-form-status{color:#F3F8FC}
 input,select,textarea{background:#173750;color:#F3F8FC;border-color:#355E72;color-scheme:dark}
 input::placeholder,textarea::placeholder{color:#ABC6D7}
 button{background:#102B40;color:#F3F8FC;border-color:#355E72}
 .sqev-primary{background:#60F1AD;color:#0A1B2E;border-color:#60F1AD}
 [hidden]{display:none!important}
 .sqev-photo-section{display:grid;gap:8px;min-width:0}
 .sqev-photo-section>strong{font-size:13px}
 .sqev-photo-pick{position:relative;display:grid;place-items:center;gap:5px;padding:16px;border:1px dashed #355E72;border-radius:10px;cursor:pointer;color:#60F1AD}
 .sqev-photo-pick input{position:absolute;inset:0;opacity:0;cursor:pointer;padding:0;height:100%}
 .sqev-photo-pick:focus-within{outline:2px solid #60F1AD}
 #sqev-photo-preview{display:block;width:100%;max-height:180px;object-fit:cover;border-radius:10px}
 #sqev-remove-photo{justify-self:start;min-height:36px;font-size:12px}
 `;
 modalRoot.append(modalStyle,panel.querySelector('#sqev-create-box'));
 document.body.append(modalHost);
 const $=id=>panel.querySelector('#'+id)||modalRoot.getElementById(id),message=t=>{$('sqev-message').textContent=t;const el=$('sqev-message');el.classList.toggle('sqev-status',!!t);if(t)el.scrollIntoView({block:'nearest'});};
 const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const date=v=>new Date(v).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
 const localDate=v=>{const d=new Date(v);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)};
 let selected=null,activeSection='schedule',busy=false;
 let allEvents=[],filter='all',calendarDate='',month=new Date(),creating=false;
 const dayKey=v=>{const d=new Date(v);return Number.isFinite(d.getTime())?localDate(d).slice(0,10):''};
 const isPast=e=>new Date(e.ends_at).getTime()<Date.now();
 const savedKey=()=> 'doweo-event-bookmarks:'+String(getUser()?.id||'');
 function bookmarks(){try{return new Set(JSON.parse(localStorage.getItem(savedKey())||'[]'))}catch{return new Set()}}
 function coverUrl(v){if(typeof v==='string'&&v.length<=180000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(v))return v;try{const u=new URL(v);return u.protocol==='https:'?u.href:''}catch{return ''}}
 let week=new Date(),weekInitialized=false;
 function renderWeek(){
 const start=new Date(week.getFullYear(),week.getMonth(),week.getDate()-week.getDay());
 $('dw-event-month').textContent=week.toLocaleDateString(undefined,{month:'short',year:'numeric'})+' ⌄';
 $('dw-event-days').innerHTML=Array.from({length:7},(_,i)=>{const d=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i),key=dayKey(d),has=allEvents.some(e=>dayKey(e.starts_at)===key);return '<button type="button" data-week-day="'+key+'" aria-pressed="'+(calendarDate===key)+'" aria-label="'+safe(d.toLocaleDateString(undefined,{dateStyle:'full'}))+'"><small>'+safe(d.toLocaleDateString(undefined,{weekday:'short'}))+'</small><strong>'+d.getDate()+'</strong><span aria-hidden="true">'+(has?'•':'&nbsp;')+'</span></button>'}).join('');
 const count=allEvents.filter(e=>!isPast(e)&&new Date(e.starts_at).getMonth()===week.getMonth()&&new Date(e.starts_at).getFullYear()===week.getFullYear()).length;
 $('dw-event-summary-month').textContent=week.toLocaleDateString(undefined,{month:'long',year:'numeric'});
 $('dw-event-summary-count').textContent=count+' upcoming event'+(count===1?'':'s');
 }
 function renderCalendar(){renderWeek();
  $('sqev-month').textContent=month.toLocaleDateString(undefined,{month:'long',year:'numeric'});
  const y=month.getFullYear(),m=month.getMonth(),first=new Date(y,m,1).getDay(),last=new Date(y,m+1,0).getDate();
  const headers=['S','M','T','W','T','F','S'].map(x=>'<span>'+x+'</span>').join('');
  $('sqev-calendar-grid').innerHTML=headers+'<span></span>'.repeat(first)+Array.from({length:last},(_,i)=>{
   const day=i+1,key=dayKey(new Date(y,m,day)),has=allEvents.some(e=>dayKey(e.starts_at)===key);
   return '<button type="button" data-day="'+key+'" data-has-events="'+has+'" aria-pressed="'+(key===calendarDate)+'" aria-label="'+safe(new Date(y,m,day).toLocaleDateString(undefined,{dateStyle:'full'}))+'">'+day+'</button>';
  }).join('');
 }
 function renderFeed(){
  const query=$('sqev-search').value.trim().toLocaleLowerCase(),tracker=$('sqev-tracker-filter').value;
  const filtered=allEvents.filter(e=>{
   if(filter==='mine'&&e.created_by!==getUser()?.id)return false;
   if(filter==='going'&&(e.my_rsvp!=='going'||isPast(e)))return false;
   if(filter==='past'&&!isPast(e))return false;
   if(filter==='all'&&isPast(e)&&!calendarDate)return false;
   if(tracker&&e.tracker_id!==tracker)return false;
   if(calendarDate&&dayKey(e.starts_at)!==calendarDate)return false;
   if($('dw-event-period').value==='month'&&(new Date(e.starts_at).getMonth()!==week.getMonth()||new Date(e.starts_at).getFullYear()!==week.getFullYear()))return false;
   const attendance=$('dw-event-attendance').value;
   if((attendance==='going'&&e.my_rsvp!=='going')||(attendance==='notgoing'&&e.my_rsvp==='going'))return false;
   return !query||[e.title,e.location,e.description,e.tracker_name].some(x=>String(x||'').toLocaleLowerCase().includes(query));
  });
  if(filter==='past')filtered.reverse();
  $('sqev-feed-title').textContent=calendarDate?'Events on '+new Date(calendarDate+'T12:00').toLocaleDateString(undefined,{dateStyle:'medium'}):({all:'Upcoming Events',mine:'My Events',going:'Going',past:'Past Events'}[filter]);
  $('sqev-count').textContent=filtered.length+' events';
  const saved=bookmarks();
  $('sqev-list').innerHTML=filtered.length?filtered.map(e=>{
   const d=new Date(e.starts_at),cover=coverUrl(e.cover_url),marked=saved.has(String(e.id));
   return `<article class="sqev-item sqev-event-card">
    <div class="sqev-cover"><span class="sqev-cover-symbol" aria-hidden="true">▦</span>${cover?' <img loading="lazy" referrerpolicy="no-referrer" alt="" src="'+safe(cover)+'">':''}
    <span class="sqev-date-tile"><small>${safe(d.toLocaleDateString(undefined,{month:'short'}))}</small><strong>${safe(d.getDate())}</strong></span><span class="dw-event-weekday">${safe(d.toLocaleDateString(undefined,{weekday:"short"}))}</span></div>
    <div class="sqev-card-copy"><h4><button type="button" class="sqev-open-card" data-open="${safe(e.id)}">${safe(e.title)}</button></h4>
    <p>⌖ ${safe(e.location||'Location not set')}</p><p>◷ ${safe(date(e.starts_at))}</p>
    <p>${Number.isInteger(e.going_count)?'♧ '+e.going_count+' going · ':''}${safe(e.tracker_name)}</p><div class="dw-event-card-footer">${e.my_rsvp==="going"?'<span class="dw-event-going">Going</span>':''}<button type="button" data-open="${safe(e.id)}">View details ›</button></div></div>
    <button type="button" class="sqev-save" data-bookmark="${safe(e.id)}" aria-label="Save event" aria-pressed="${marked}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v18l-7-5-7 5z"/></svg></button></article>`;
  }).join(''):'<div class="sqev-empty">No matching events. Create an event or change your filters.</div>';
  $('sqev-list').querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>img.remove(),{once:true}));
  renderCalendar();
 }
 panel.querySelector('.sqev-filters').addEventListener('click',ev=>{const b=ev.target.closest('[data-filter]');if(!b)return;filter=b.dataset.filter;calendarDate='';panel.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderFeed()});
 $('dw-event-days').onclick=ev=>{const b=ev.target.closest('[data-week-day]');if(b){calendarDate=calendarDate===b.dataset.weekDay?'':b.dataset.weekDay;renderFeed()}};
 for(const [id,offset] of [['dw-event-prev',-7],['dw-event-next',7]])$(id).onclick=()=>{week=new Date(week.getFullYear(),week.getMonth(),week.getDate()+offset);calendarDate='';renderFeed()};
 $('dw-event-month').onclick=()=>{month=new Date(week.getFullYear(),week.getMonth(),1);$('sqev-calendar-toggle').click()};
 $('dw-event-summary').onclick=()=>{$('dw-event-period').value=$('dw-event-period').value==='month'?'':'month';calendarDate='';renderFeed()};
 $('dw-event-period').onchange=renderFeed;$('dw-event-attendance').onchange=renderFeed;
 $('sqev-search').addEventListener('input',renderFeed);
 $('sqev-tracker-filter').addEventListener('change',renderFeed);
 $('sqev-calendar-toggle').onclick=()=>{const el=$('sqev-calendar');el.hidden=!el.hidden;$('sqev-calendar-toggle').setAttribute('aria-expanded',String(!el.hidden));renderCalendar()};
 $('sqev-prev-month').onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()-1,1);renderCalendar()};
 $('sqev-next-month').onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()+1,1);renderCalendar()};
 $('sqev-calendar-grid').onclick=ev=>{const b=ev.target.closest('[data-day]');if(b){calendarDate=calendarDate===b.dataset.day?'':b.dataset.day;renderFeed()}};
 $('sqev-clear-date').onclick=()=>{calendarDate='';renderFeed()};

 function setEventSection(section){
  activeSection=section;
  $('sqev-manage-gear').setAttribute('aria-pressed',String(section==='manage'));
  $('sqev-mobile-sections').querySelectorAll('[data-section]').forEach(b=>{const on=b.dataset.section===section;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  $('sqev-details').querySelectorAll('[data-ev-section]').forEach(el=>el.classList.toggle('sqev-show',el.dataset.evSection===section));
 }
 $('sqev-mobile-sections').addEventListener('click',ev=>{const b=ev.target.closest('[data-section]');if(b)setEventSection(b.dataset.section)});
 async function saveEventAction(button,work,success='Saved.'){
  if(busy)return;busy=true;
  if(button)button.disabled=true;
  try{await work();message(success);await details(selected)}
  catch(error){message(error.message||'Could not save. Please try again.')}
  finally{busy=false;if(button?.isConnected)button.disabled=false}
 }

 async function load(){
  const trackers=getTrackers()||[], select=$('sqev-form').elements.tracker_id;
  const previous=select.value;
  select.innerHTML=trackers.map(t=>`<option value="${safe(t.id)}">${safe(t.name)}</option>`).join('');
  if(previous && trackers.some(t=>t.id===previous))select.value=previous;
  const trackerFilter=$('sqev-tracker-filter'),lastTracker=trackerFilter.value;
  trackerFilter.innerHTML='<option value="">All trackers</option>'+select.innerHTML;
  trackerFilter.value=trackers.some(t=>String(t.id)===lastTracker)?lastTracker:'';
  $('sqev-create-toggle').disabled=!trackers.length;
  if(!trackers.length){allEvents=[];renderFeed();$('sqev-list').innerHTML='<div class="sqev-empty">Create or join a tracker to start planning events.</div>';return;}
  const results=await Promise.allSettled(trackers.map(t=>api('events?tracker_id='+encodeURIComponent(t.id))));
  const failures=results.filter(x=>x.status==='rejected').length;
  const events=results.flatMap((r,i)=>r.status==='fulfilled' && Array.isArray(r.value)?r.value.map(e=>({...e,tracker_name:trackers[i].name})):[])
     .sort((a,b)=>new Date(a.starts_at)-new Date(b.starts_at));
  const now=Date.now(),upcoming=events.filter(e=>new Date(e.ends_at).getTime()>=now).length;
  $('sqev-total').textContent=String(events.length);
  $('sqev-upcoming').textContent=String(upcoming);
  $('sqev-past').textContent=String(events.length-upcoming);
  allEvents=events;if(!weekInitialized&&events.length){const next=events.find(e=>!isPast(e));if(next)week=new Date(next.starts_at);weekInitialized=true;}renderFeed();
  if(failures)message('Some trackers could not be loaded. Try refreshing.');
 }
 async function details(id){
  const data=await api('events/'+encodeURIComponent(id)),e=data.event;selected=id;
  const own=e.created_by===getUser()?.id;
  $('sqev-manage-gear').hidden=!own;
  const tracker=await api('trackers/'+encodeURIComponent(e.tracker_id)).catch(()=>({entries:[]}));
  const linked=new Set(data.expenses.map(x=>x.id));
  $('sqev-dashboard').hidden=true;
  $('sqev-details-page').hidden=false;
  $('sqev-details').innerHTML=`
   <div class="sqev-hero" ${coverUrl(e.cover_url)?'style="background-image:url(&quot;'+safe(coverUrl(e.cover_url).replace(/\\/g,'%5C').replace(/"/g,'%22'))+'&quot;)"':''}>
    <div class="sqev-hero-content">
     <span class="sqev-eyebrow">DOWEO / EVENT DETAILS</span><h2>${safe(e.title)}</h2>
     <p class="sqev-subtitle">${safe(e.description||'Plan together, enjoy the event.')}</p>
     <div class="sqev-event-meta">
      <span>◷ ${safe(date(e.starts_at))} – ${safe(date(e.ends_at))}</span>
      <span>⌖ ${safe(e.location||'Location not set')}</span>
     </div>
     
    </div>
   </div>
   <div class="sqev-details-grid">
    <div>
     <section class="sqev-box" data-ev-section="schedule"><div class="sqev-section-title"><h3>Schedule</h3><span class="sqev-muted">${data.schedule.length} activities</span></div>
     <div class="sqev-timeline">${data.schedule.length?data.schedule.sort((a,b)=>new Date(a.starts_at)-new Date(b.starts_at)).map(i=>`<div class="sqev-item"><strong>${safe(i.title)}</strong><p>${safe(date(i.starts_at))}</p><p>${safe(i.location)} ${safe(i.notes)}</p>${own?`<div class="sqev-small-actions"><button type="button" data-edit-item="${safe(i.id)}">Edit</button><button type="button" data-remove-item="${safe(i.id)}">Remove</button></div>`:''}</div>`).join(''):'<p class="sqev-muted">No scheduled activities yet.</p>'}</div><div id="sqev-schedule-edit"></div>
     ${own?`<details class="sqev-collapsible"><summary>Add activity</summary><form id="sqev-schedule"><h3 style="margin-top:12px">New activity</h3><div class="sqev-grid"><label>Activity name<input name="title" required></label><label>Date and time<input name="starts" type="datetime-local" required></label></div><label>Location<input name="location" placeholder="Optional"></label><button type="submit">Add to schedule</button></form></details>`:''}
     </section>
     <section class="sqev-box" data-ev-section="expenses"><div class="sqev-section-title"><h3>Event expenses</h3><span class="sqev-muted">${data.expenses.length} linked</span></div>
     <div class="sqev-metric">${safe(tracker.currency||'USD')} ${data.expenses.reduce((a,x)=>a+(x.type==='debt'?Number(x.amount)||0:0),0).toFixed(2)}</div><p class="sqev-muted">Total linked expenses · Debts and payments continue to use tracker balances and approvals.</p>
     <details class="sqev-collapsible sqev-new-expense"><summary>＋ Add Expense</summary>
      <form id="sqev-new-expense">
       <p class="sqev-muted">Add an expense directly to this event's tracker. Normal approval rules still apply.</p>
       <div class="sqev-grid">
        <label>Who owes<select name="from" required><option value="">Choose member</option>${(tracker.members||[]).map(m=>`<option value="${safe(m.name)}">${safe(m.name)}</option>`).join('')}</select></label>
        <label>Who paid<select name="to" required><option value="">Choose member</option>${(tracker.members||[]).map(m=>`<option value="${safe(m.name)}">${safe(m.name)}</option>`).join('')}</select></label>
        <label>Amount (${safe(tracker.currency||'USD')})<input type="number" name="amount" min="0.01" max="1000000000" step="0.01" required placeholder="0.00" inputmode="decimal"></label>
        <label>Description<input name="note" maxlength="200" placeholder="Tickets, snacks..." required></label>
       </div>
       <button type="submit" class="sqev-primary">Save expense</button>
      </form>
     </details>
     ${data.expenses.length?data.expenses.map(x=>`<div class="sqev-item"><strong>${safe(x.note||'Expense')}</strong><p>${safe(x.from_name||x.from||'')} · ${safe(x.amount)}</p><button data-unlink="${safe(x.id)}">Unlink</button></div>`).join(''):'<p class="sqev-muted">Link an existing tracker expense to keep it organized with this event.</p>'}
     <details class="sqev-collapsible"><summary>Link existing expense</summary><form id="sqev-expense"><label>Existing tracker expense<select name="entry_id" required><option value="">Choose an expense...</option>${(tracker.entries||[]).filter(x=>!linked.has(x.id)).map(x=>`<option value="${safe(x.id)}">${safe(x.note||x.from+' → '+x.to)} · ${safe(x.amount)}</option>`).join('')}</select></label><button type="submit">Link expense</button></form></details>
     </section>
    </div>
    <div>
     <section class="sqev-box" data-ev-section="rsvp"><div class="sqev-section-title"><h3>RSVP</h3><span class="sqev-pill">${data.rsvps.filter(r=>r.status==='going').length} GOING</span></div>
      <p class="sqev-muted">Will you be there?</p>
      <div class="sqev-actions">${['going','maybe','declined'].map(status=>`<button type="button" class="sqev-rsvp-button ${data.rsvps.some(r=>r.user_id===getUser()?.id&&r.status===status)?'active':''}" data-rsvp="${status}">${status==='going'?'Going':status==='maybe'?'Maybe':'Declined'}</button>`).join('')}</div>
      <p class="sqev-muted">${data.rsvps.length} responses · ${data.rsvps.filter(r=>r.status==='maybe').length} maybe · ${data.rsvps.filter(r=>r.status==='declined').length} declined</p>
     </section>
     <section class="sqev-box" data-ev-section="guests"><div class="sqev-section-title"><h3>Guest list & invitations</h3><span class="sqev-muted">${(data.people||[]).length} tracker members</span></div>
      <div class="sqev-guest-grid">${(data.people||[]).map(p=>`<div class="sqev-guest"><span class="sqev-avatar">${safe((p.name||'?').slice(0,1).toUpperCase())}</span><div><strong>${safe(p.name)}</strong><small>${safe(p.status==='not_responded'?(p.invited?'Invited · Awaiting RSVP':'Not invited'):p.status)}</small></div></div>`).join('')}</div>
      ${own?`<details class="sqev-collapsible"><summary>Invite a member</summary><form id="sqev-invite"><label>Invite an existing tracker member<select name="user_id" required><option value="">Choose a person...</option>${(data.people||[]).filter(p=>p.id!==getUser()?.id).map(p=>`<option value="${safe(p.id)}">${safe(p.name)}</option>`).join('')}</select></label><button type="submit">Send invitation</button></form></details>`:''}
      <p class="sqev-muted">To invite someone outside this tracker, add them as a tracker member first.</p>
     </section>
     <section class="sqev-box" data-ev-section="tasks"><div class="sqev-section-title"><h3>Shared checklist</h3><span class="sqev-muted">${(data.tasks||[]).filter(t=>t.completed).length}/${(data.tasks||[]).length} complete</span></div>
      ${(data.tasks||[]).map(t=>`<div class="sqev-task ${t.completed?'done':''}"><input type="checkbox" data-task-toggle="${safe(t.id)}" ${t.completed?'checked':''} ${own||t.assigned_to===getUser()?.id?'':'disabled'} aria-label="Complete task"><div class="sqev-task-main"><strong>${safe(t.title)}</strong><small class="sqev-muted" style="display:block">Assigned: ${safe((data.people||[]).find(p=>p.id===t.assigned_to)?.name||'Unassigned')}</small></div>${own?`<button type="button" data-task-delete="${safe(t.id)}">Remove</button>`:''}</div>`).join('')||'<p class="sqev-muted">No checklist tasks yet.</p>'}
      ${own?`<details class="sqev-collapsible"><summary>Add checklist task</summary><form id="sqev-task"><label>Task<input name="title" maxlength="200" required placeholder="Bring supplies, book tickets..."></label><label>Assign to<select name="assigned_to"><option value="">Unassigned</option>${(data.people||[]).map(p=>`<option value="${safe(p.id)}">${safe(p.name)}</option>`).join('')}</select></label><button type="submit">Add task</button></form></details>`:''}
     </section>
    </div>
   </div>
   ${own?`<section class="sqev-box sqev-manage-wide" data-ev-section="manage"><div class="sqev-section-title"><h3>Manage event</h3></div><p class="sqev-muted">Update the event details or remove it from your tracker.</p><div class="sqev-actions"><button type="button" data-edit="1"><span>Edit event details<small>Title, schedule, location and cover photo</small></span><span aria-hidden="true">›</span></button><button type="button" data-delete="1"><span>Delete event<small>Remove the event; tracker expenses remain</small></span><span aria-hidden="true">›</span></button></div></section>`:''}`;
  // Mobile sections are explicit, accessible buttons rather than a long, difficult-to-use page.
  const sections=[['schedule','Schedule'],['rsvp','RSVP'],['guests','Guests'],['expenses','Expenses'],['tasks','Checklist'],['manage','Manage']];
  const available=sections.filter(([key])=>!!$('sqev-details').querySelector('[data-ev-section="'+key+'"]'));
  const mobileTabs=$('sqev-mobile-sections');
  mobileTabs.innerHTML=available.map(([key,label])=>'<button type="button" data-section="'+key+'">'+label+'</button>').join('');
  setEventSection(available.some(([key])=>key===activeSection)?activeSection:'schedule');
  if(own) $('sqev-details').querySelector('[data-edit]').onclick=()=>openEventForm(e);
 }
 // Navigation buttons are present in index.html, so they remain visible during loading.
 // Reuse them rather than creating a duplicate menu item after asynchronous initialization.
 let nav=document.getElementById('sqev-nav');
 if(!nav){
  nav=document.createElement('button');nav.type='button';nav.id='sqev-nav';nav.className='sq-nav-link';
  nav.innerHTML='<span class="sq-nav-icon">◈</span><span class="sq-nav-label">Events</span>';
  const anchor=document.getElementById('sq-finance-nav');
  if(anchor)anchor.after(nav);else document.querySelector('.sidebar')?.append(nav);
 }
 const mobileNav=document.querySelector('.sq-mobile-nav');
 let mobileButton=document.getElementById('sqev-mobile-nav');
 if(mobileNav&&!mobileButton){
  mobileButton=document.createElement('button');
  mobileButton.type='button';mobileButton.id='sqev-mobile-nav';
  mobileButton.innerHTML='<span class="sq-m-icon" aria-hidden="true">◈</span>Events';
  const mobileAnchor=document.getElementById('sq-mobile-finance');
  if(mobileAnchor)mobileAnchor.after(mobileButton);else mobileNav.append(mobileButton);
 }
 function closeEvents(){
  if(panel.hidden)return;
  if($('sqev-create-box').open)$('sqev-create-box').close();
  document.body.classList.remove('sqev-creating-event');
  panel.hidden=true;
  document.body.classList.remove('sqev-page-open');
  nav.classList.remove('active');
  nav.removeAttribute('aria-current');
  mobileButton?.classList.remove('active');
 }
 function backToEvents(){selected=null;$('sqev-dashboard').hidden=false;$('sqev-details-page').hidden=true;message('');window.scrollTo({top:0,behavior:'instant'});}
 async function openEvents(){
  // Restore the existing app workspace, then use the same page container as other sections.
  if(panel.hidden)document.getElementById('nav-home')?.click();
  panel.hidden=false;document.body.classList.add('sqev-page-open');
  nav.classList.add('active');nav.setAttribute('aria-current','page');
  mobileButton?.classList.add('active');backToEvents();
  try{await load()}catch(e){message(e.message)}
 }
 nav.addEventListener('click',openEvents);
 mobileButton?.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();openEvents()});
 document.querySelector('.sidebar')?.addEventListener('click',ev=>{
  if(ev.target.closest('#sqev-nav'))return;
  if(ev.target.closest('button.sq-nav-link, #side-toggle, #nav-home, #nav-trackers, #nav-profile, #nav-about, #nav-friends, #sq-finance-nav'))closeEvents();
 },true);
 mobileNav?.addEventListener('click',ev=>{if(!ev.target.closest('#sqev-mobile-nav'))closeEvents()},true);
 $('sqev-back-home').onclick=()=>{closeEvents();document.getElementById('nav-home')?.click();};
 $('sqev-back-events').onclick=backToEvents;
 $('sqev-manage-gear').onclick=()=>{setEventSection('manage');const tab=$('sqev-mobile-sections').querySelector('[data-section="manage"]');tab?.scrollIntoView({block:'nearest',inline:'nearest'});$('sqev-details').querySelector('[data-ev-section="manage"]')?.scrollIntoView({block:'nearest',behavior:'smooth'})};
 const dialog=$('sqev-create-box'),formStatus=t=>{$('sqev-form-status').textContent=t};
 const eventForm=$('sqev-form'),fields=eventForm.elements;
 const startField=fields.starts,endField=fields.ends;
 let editingId=null,photoPending=false,photoGeneration=0;
 function showPhoto(value){
  fields.cover_url.value=value||'';
  const preview=$('sqev-photo-preview'),url=coverUrl(value);
  preview.hidden=!url;
  if(url)preview.src=url;else preview.removeAttribute('src');
  $('sqev-remove-photo').hidden=!value;
 }
 async function compressPhoto(file){
  if(file.size>25*1024*1024)throw Error('Choose a photo under 25 MB.');
  const object=URL.createObjectURL(file);
  try{
   const image=new Image();image.src=object;
   await image.decode();
   if(!image.naturalWidth||!image.naturalHeight)throw Error('Invalid photo.');
   const canvas=document.createElement('canvas');
   for(const size of [1000,760,520]){
    const scale=Math.min(1,size/Math.max(image.naturalWidth,image.naturalHeight));
    canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
    const ctx=canvas.getContext('2d');ctx.fillStyle='#102B40';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
    for(const quality of [.82,.65,.48]){const data=canvas.toDataURL('image/jpeg',quality);if(data.length<=180000&&coverUrl(data))return data}
   }
   throw Error('Photo is too large after compression.');
  }finally{URL.revokeObjectURL(object)}
 }
 fields.cover_file.addEventListener('change',async()=>{
  const file=fields.cover_file.files?.[0];if(!file)return;
  const token=++photoGeneration;photoPending=true;
  const submit=eventForm.querySelector('[type=submit]');submit.disabled=true;$('sqev-photo-status').textContent='Preparing photo…';
  try{const value=await compressPhoto(file);if(token===photoGeneration){showPhoto(value);$('sqev-photo-status').textContent='Photo ready to save.'}}
  catch(error){if(token===photoGeneration)$('sqev-photo-status').textContent='Could not read this photo. Try a JPEG, PNG or another photo.'}
  finally{if(token===photoGeneration){photoPending=false;submit.disabled=false;fields.cover_file.value=''}}
 });
 $('sqev-remove-photo').onclick=()=>{photoGeneration++;photoPending=false;fields.cover_file.value='';showPhoto('');$('sqev-photo-status').textContent='';eventForm.querySelector('[type=submit]').disabled=false};
 function setDateParts(prefix,value){
  const local=localDate(value);
  fields[prefix+'_date'].value=local.slice(0,10);
  fields[prefix+'_time'].value=local.slice(11,16);
 }
 function syncDateParts(){
  startField.value=fields.start_date.value&&fields.start_time.value?fields.start_date.value+'T'+fields.start_time.value:'';
  endField.value=fields.end_date.value&&fields.end_time.value?fields.end_date.value+'T'+fields.end_time.value:'';
  fields.end_date.min=fields.start_date.value;
 }
 function minimumEnd(){
  syncDateParts();
  if(!startField.value)return;
  const start=new Date(startField.value);
  if(!Number.isFinite(start.getTime()))return;
  if(!endField.value||new Date(endField.value)<=start){setDateParts('end',new Date(start.getTime()+2*60*60*1000));syncDateParts()}
 }
 function seedDates(){
  if(!fields.start_date.value&&!fields.start_time.value){
   const next=new Date();next.setMinutes(Math.ceil((next.getMinutes()+1)/15)*15,0,0);
   setDateParts('start',next);setDateParts('end',new Date(next.getTime()+2*60*60*1000));
  }
  syncDateParts();
 }
 function dismissForm(){document.body.classList.remove('sqev-creating-event');if(dialog.open)dialog.close()}
 function closeCreate(){if(!creating&&dialog.open)dismissForm()}
 function openEventForm(event=null){
  if(dialog.open||creating)return;
  editingId=event?.id||null;photoGeneration++;photoPending=false;
  const previousTracker=fields.tracker_id.value;
  eventForm.reset();fields.tracker_id.value=event?.tracker_id||previousTracker;
  if(!fields.tracker_id.value&&fields.tracker_id.options.length)fields.tracker_id.selectedIndex=0;
  fields.tracker_id.disabled=!!event;
  $('sqev-tracker-field').hidden=!!event;
  $('sqev-create-title').textContent=event?'Edit Event':'Create New Event';
  dialog.querySelector('.sqev-dialog-head p').textContent=event?'Update your event details and cover photo.':'Plan together and split shared expenses.';
  eventForm.querySelector('[type=submit]').textContent=event?'Save Changes':'Create Event';
  eventForm.querySelector('[type=submit]').disabled=false;
  $('sqev-photo-status').textContent='';
  if(event){fields.title.value=event.title||'';fields.description.value=event.description||'';fields.location.value=event.location||'';setDateParts('start',event.starts_at);setDateParts('end',event.ends_at);showPhoto(event.cover_url||'')}
  else{showPhoto('');seedDates()}
  syncDateParts();formStatus('');
  dialog.showModal();document.body.classList.add('sqev-creating-event');
  dialog.querySelector('.sqev-form-body').scrollTop=0;
  $('sqev-cancel-create').focus({preventScroll:true});
 }
 // UI_RELEASE: doweo-poll-event-draft-20261128-v1
 window.dwCreateEventFromPoll=async ({trackerId,title,question})=>{
  if(creating||dialog.open)throw Error('Close the current event editor first.');
  if(!(getTrackers()||[]).some(t=>String(t.id)===String(trackerId)))throw Error('This tracker is no longer available.');
  await openEvents();
  if(!Array.from(fields.tracker_id.options).some(o=>o.value===String(trackerId)))throw Error('The event tracker is unavailable.');
  fields.tracker_id.value=String(trackerId);openEventForm();
  fields.title.value=String(title||'').slice(0,120);
  fields.description.value=('From group poll: '+String(question||'')).slice(0,500);
  fields.title.focus({preventScroll:true});
 };
 $('sqev-create-toggle').onclick=()=>{if($('sqev-dashboard').hidden)backToEvents();openEventForm()};
 $('sqev-cancel-create').onclick=closeCreate;
 $('sqev-form-cancel').onclick=closeCreate;
 dialog.addEventListener('cancel',ev=>{ev.preventDefault();if(!creating)dismissForm()});
 dialog.addEventListener('close',()=>{photoGeneration++;photoPending=false;document.body.classList.remove('sqev-creating-event');formStatus('');if(!panel.hidden)(editingId?$('sqev-details').querySelector('[data-edit]'):$('sqev-create-toggle'))?.focus({preventScroll:true})});
 for(const name of ['start_date','start_time'])fields[name].addEventListener('change',minimumEnd);
 for(const name of ['end_date','end_time'])fields[name].addEventListener('change',syncDateParts);
 $('sqev-form').onsubmit=async ev=>{
  ev.preventDefault();if(creating)return;if(photoPending){formStatus('Wait for the photo to finish preparing.');return}const form=ev.currentTarget,f=form.elements;syncDateParts();
  const start=new Date(f.starts.value),end=new Date(f.ends.value),title=f.title.value.trim();
  if(!title){formStatus('Enter an event title.');f.title.focus();return}
  if(!f.starts.value||!f.ends.value||!Number.isFinite(start.getTime())||!Number.isFinite(end.getTime())){formStatus('Choose valid start and end dates.');return}
  if(end<=start){formStatus('The event must end after it starts.');fields.end_time.focus();return}
  if(f.cover_url.value&&!coverUrl(f.cover_url.value)){formStatus('Choose a valid photo or remove the current cover.');return}
  const submit=form.querySelector('[type=submit]');creating=true;submit.disabled=true;$('sqev-cancel-create').disabled=true;$('sqev-form-cancel').disabled=true;formStatus(editingId?'Saving changes…':'Creating event…');
  let created;
  const edit=editingId;
  try{created=await api(edit?'events/'+encodeURIComponent(edit):'events',edit?'PATCH':'POST',{tracker_id:f.tracker_id.value,title,description:f.description.value,location:f.location.value,starts_at:start.toISOString(),ends_at:end.toISOString(),cover_url:f.cover_url.value.trim()})}
  catch(error){formStatus(error.message||'Could not create the event. Please try again.');return}
  finally{creating=false;submit.disabled=false;$('sqev-cancel-create').disabled=false;$('sqev-form-cancel').disabled=false}
  form.reset();fields.end_date.removeAttribute('min');dismissForm();
  if(edit){try{await load();await details(edit);message('Event updated.')}catch(error){message('Event updated. Refresh to see the latest details.')}return}
  filter='all';calendarDate='';$('sqev-search').value='';$('sqev-tracker-filter').value='';panel.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==='all')));
  if(created?.id){allEvents=[...allEvents,{...created,tracker_name:(getTrackers()||[]).find(t=>String(t.id)===String(created.tracker_id))?.name||'',my_rsvp:'going',going_count:1}];renderFeed()}
  try{await load();message('Event created.')}catch(error){message('Event created. Refresh to see the latest events.')}
 };
 $('sqev-list').onclick=async ev=>{
  const save=ev.target.closest('[data-bookmark]');
  if(save){const ids=bookmarks(),id=save.dataset.bookmark;if(ids.has(id))ids.delete(id);else ids.add(id);try{localStorage.setItem(savedKey(),JSON.stringify([...ids]));save.setAttribute('aria-pressed',String(ids.has(id)))}catch{message('Could not save this bookmark on this device.')}return}
  const b=ev.target.closest('[data-open]');if(b)try{await details(b.dataset.open);window.scrollTo({top:0,behavior:'instant'})}catch(e){message(e.message)}
 };
 $('sqev-details').onclick=async ev=>{
  const b=ev.target.closest('button');if(!b||!selected)return;
  try{
   if(b.dataset.rsvp){await api('events/'+selected+'/rsvp','POST',{status:b.dataset.rsvp});await load()}
   else if(b.dataset.removeItem)await api('events/'+selected+'/schedule/'+b.dataset.removeItem,'DELETE');
   else if(b.dataset.unlink)await api('events/'+selected+'/expenses/'+b.dataset.unlink,'DELETE');
   else if(b.dataset.taskDelete){if(!confirm('Remove this checklist task?'))return;await api('events/'+selected+'/tasks/'+encodeURIComponent(b.dataset.taskDelete),'DELETE');}
   else if(b.dataset.editItem){
    const item=(await api('events/'+selected)).schedule.find(i=>i.id===b.dataset.editItem);
    if(!item)return message('Activity not found.');
    activeSection='schedule';
    $('sqev-schedule-edit').innerHTML='<form id="sqev-schedule-update" class="sqev-item"><h3>Edit activity</h3><input type="hidden" name="item_id" value="'+safe(item.id)+'"><label>Activity<input name="title" required maxlength="120" value="'+safe(item.title)+'"></label><label>Starts<input name="starts" type="datetime-local" required value="'+localDate(item.starts_at)+'"></label><label>Location<input name="location" value="'+safe(item.location||'')+'"></label><label>Notes<textarea name="notes">'+safe(item.notes||'')+'</textarea></label><button type="submit" class="sqev-primary">Save activity</button><button type="button" data-cancel-edit="1">Cancel</button></form>';
    $('sqev-schedule-edit').scrollIntoView({block:'nearest'});return;
   }
   else if(b.dataset.cancelEdit){$('sqev-schedule-edit').innerHTML='';return;}
   else if(b.dataset.delete!==undefined){if(!confirm('Delete this event and its RSVP/schedule? Tracker expenses will remain.'))return;await api('events/'+selected,'DELETE');backToEvents();await load();message('Event deleted.');return;}
   else return;
   message('Saved.');await details(selected);
  }catch(e){message(e.message)}
 };
 $('sqev-details').addEventListener('change',async ev=>{
  const cb=ev.target.closest('[data-task-toggle]');
  if(!cb||!selected||busy)return;
  const intended=cb.checked;cb.disabled=true;
  await saveEventAction(cb,()=>api('events/'+selected+'/tasks/'+encodeURIComponent(cb.dataset.taskToggle),'PATCH',{completed:intended}),'Checklist updated.');
 });
 $('sqev-details').addEventListener('submit',async ev=>{
  const form=ev.target;
  if(!['sqev-edit','sqev-expense','sqev-new-expense','sqev-schedule','sqev-schedule-update','sqev-invite','sqev-task'].includes(form.id))return;
  ev.preventDefault();if(busy)return;
  const f=form.elements, id=selected, button=form.querySelector('[type=submit]');
  if(form.id==='sqev-edit'||form.id==='sqev-schedule-update'){
   const starts=new Date(f.starts.value);
   if(!Number.isFinite(starts.getTime()))return message('Enter a valid date.');
   if(form.id==='sqev-edit'){
    const ends=new Date(f.ends.value);
    if(!Number.isFinite(ends.getTime())||ends<=starts)return message('End must be after start.');
   }
  }
  await saveEventAction(button,async()=>{
   if(form.id==='sqev-edit')await api('events/'+id,'PATCH',{title:f.title.value,location:f.location.value,description:f.description.value,cover_url:f.cover_url.value,starts_at:new Date(f.starts.value).toISOString(),ends_at:new Date(f.ends.value).toISOString()});
   if(form.id==='sqev-expense'){if(!f.entry_id.value)throw Error('Choose an expense first.');await api('events/'+id+'/expenses','POST',{entry_id:f.entry_id.value})}
   if(form.id==='sqev-new-expense'){
    const from=f.from.value,to=f.to.value,amount=Number(f.amount.value),note=f.note.value.trim();
    if(!from||!to||from===to)throw Error('Choose two different tracker members.');
    if(!Number.isFinite(amount)||amount<=0||amount>1e9)throw Error('Enter a valid amount.');
    if(!note)throw Error('Add a description.');
    const eventInfo=await api('events/'+encodeURIComponent(id));
    const trackerId=eventInfo.event.tracker_id;
    // Read before creating so we only link the new expense, never somebody else's.
    const before=await api('trackers/'+encodeURIComponent(trackerId));
    const known=new Set((before.entries||[]).map(entry=>entry.id));
    const saved=await api('trackers/'+encodeURIComponent(trackerId)+'/entries','POST',{
     type:'debt',from,to,amount,note,currency:before.currency||'USD',date:new Date().toLocaleDateString()
    });
    const added=(saved.entries||[]).filter(entry=>!known.has(entry.id));
    const matching=added.filter(entry=>entry.type==='debt'&&entry.from===from&&entry.to===to&&Math.abs(Number(entry.amount)-amount)<0.011&&entry.note===note);
    // The API returns tracker detail rather than the new entry's id.
    const created=matching.length===1?matching[0]:added.length===1?added[0]:null;
    if(!created)throw Error('Expense saved in the tracker, but could not link automatically. Use Link existing expense below.');
    try{await api('events/'+encodeURIComponent(id)+'/expenses','POST',{entry_id:created.id})}
    catch(linkErr){throw Error('Expense saved in the tracker. Linking failed: '+linkErr.message+'. Use Link existing expense to attach it.');}
   }
   if(form.id==='sqev-schedule')await api('events/'+id+'/schedule','POST',{title:f.title.value,starts_at:new Date(f.starts.value).toISOString(),location:f.location.value});
   if(form.id==='sqev-schedule-update')await api('events/'+id+'/schedule/'+encodeURIComponent(f.item_id.value),'PATCH',{title:f.title.value,starts_at:new Date(f.starts.value).toISOString(),location:f.location.value,notes:f.notes.value});
   if(form.id==='sqev-invite')await api('events/'+id+'/invites','POST',{user_id:f.user_id.value});
   if(form.id==='sqev-task')await api('events/'+id+'/tasks','POST',{title:f.title.value,assigned_to:f.assigned_to.value||null});
  },form.id==='sqev-invite'?'Invitation sent.':'Saved.');
  if(form.id==='sqev-edit')await load();
 });

}
