// Versions allégées du jeu. Sans rien de tout ça : application Windows.
const H=typeof document!='undefined'?document.documentElement:null,P=new URLSearchParams(typeof location!='undefined'?location.search:'');
const app=P.has('casque'),nav=typeof navigator!='undefined'?navigator.userAgent:'';
export const W=!!H?.hasAttribute('data-web')&&!app;      // page web en ligne
export const L=app||W;                                   // terrain allégé (AVIF, 1,5x)
const quest=/OculusBrowser|Quest/.test(nav);
export const T=W&&!quest&&typeof matchMedia!='undefined'&&(matchMedia('(pointer:coarse)').matches||P.has('tactile')); // tablette, téléphone
export const Q=app||W&&quest||T;                         // commandes à la manette ou au doigt
