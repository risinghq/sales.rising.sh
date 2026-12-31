/** Why connecting WhatsApp stopped, in the words of the person doing it. */
const PROBLEMS = {
  cancelled: {
    title: "No terminaste en Meta",
    text: "No se conectó nada. Puedes empezar otra vez cuando quieras.",
  },
  expired: {
    title: "El permiso de Meta venció",
    text: "Dura pocos minutos. Empieza otra vez y termina sin cerrar la ventana.",
  },
  nothing_shared: {
    title: "No elegiste ningún número",
    text: "Empieza otra vez y, en la ventana de Meta, elige o agrega el número de tu negocio.",
  },
  taken: {
    title: "Ese número ya está en otro negocio",
    text: "Otra cuenta de VendeYa lo tiene conectado. Elige otro número o escríbenos.",
  },
  pin_needed: {
    title: "El número tiene un PIN propio",
    text: "En el Administrador de WhatsApp, apaga la verificación en dos pasos del número. Después actívalo aquí.",
  },
  meta_failed: {
    title: "Meta no aceptó la conexión",
    text: "Suele ser pasajero. Espera un momento e inténtalo otra vez. Si sigue igual, escríbenos.",
  },
  unavailable: {
    title: "Ahora no podemos abrir la ventana de Meta",
    text: "Inténtalo más tarde o escríbenos y lo conectamos contigo.",
  },
} as const;

export type SignupProblem = keyof typeof PROBLEMS;

/** The words for a problem named in an address or by the backend, or null. */
export function signupProblem(name: string | null | undefined) {
  return name && Object.hasOwn(PROBLEMS, name)
    ? PROBLEMS[name as SignupProblem]
    : null;
}
