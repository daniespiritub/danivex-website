// Preguntas frecuentes de la guia de root Samsung. Se usan en /root-samsung y en
// su JSON-LD (FAQPage), asi que el texto visible y el de Google son el mismo.
export const samsungRootFaq = [
  { q: '¿Se puede rootear cualquier Samsung Galaxy?',
    a: 'No. Necesitas un modelo que muestre "Desbloqueo OEM" en Opciones de desarrollador. Los modelos de Estados Unidos y Canadá (terminados en U, U1 o W) y los de operadoras japonesas no lo tienen, y desde One UI 8 Samsung quitó esa opción en todas las regiones. Si tu Galaxy sigue en One UI 7 o anterior y no es de esas regiones, normalmente sí se puede.' },
  { q: '¿Rootear un Samsung borra mis datos?',
    a: 'Sí. Desbloquear el bootloader hace un borrado completo, y la primera instalación de Magisk también requiere uno. Haz un respaldo de fotos, chats y archivos antes de empezar.' },
  { q: '¿Qué es Knox y qué pierdo al rootear?',
    a: 'Knox es la seguridad de Samsung. Al flashear algo no oficial, el contador de Knox pasa a 0x1 y eso es permanente, aunque después vuelvas a poner el firmware original. Dejan de funcionar Samsung Wallet/Pay, Carpeta Segura, Samsung Pass y algunas funciones de Samsung Health, y puedes perder la garantía.' },
  { q: '¿Puedo actualizar a One UI 8 después de rootear?',
    a: 'No te lo recomendamos. One UI 8 elimina el desbloqueo del bootloader y no se puede volver a una versión anterior del bootloader. Si actualizas, pierdes la posibilidad de desbloquear y rootear ese teléfono.' },
  { q: '¿Se puede quitar el root?',
    a: 'Sí. Desde la app Magisk puedes desinstalarlo, o flashear el firmware oficial completo con Odin. El teléfono vuelve a funcionar como antes, pero Knox se queda en 0x1 para siempre.' },
  { q: '¿Las apps de banco y los juegos funcionan con root?',
    a: 'Muchas sí, pero algunas apps de banco detectan el root o el bootloader desbloqueado y no abren. Magisk tiene una lista de exclusión (DenyList) que ayuda con algunas, pero no hay garantía para todas.' },
  { q: '¿Magisk o KernelSU?',
    a: 'Esta guía usa Magisk porque funciona en casi cualquier Galaxy con solo parchear el firmware oficial. KernelSU necesita un kernel compatible con tu modelo, así que es una opción para usuarios avanzados.' },
]
