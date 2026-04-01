# Chat empleado: Gemini Pro 3.1


# Contexto previo:

"Apoyado en el seed index.html + script.js necesito que crees una app de cronómetro y cuenta atrás. Utiliza las imágenes que te he pasado como referencia

Te adjunto el index de base:

#Index:

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Timer and Countdown</title>
<link rel="stylesheet" href="styles.css">
</head>
<body>
<h1>Timer and Countdown</h1>
<script src="script.js"></script>
</body>
</html>

# Requisitos:
- Debes usar las imágenes como referencia, pero debemos mejorar la UI y la UX para que el resultado sea profesional y que cumpla buenas prácticas de usabilidad
- Sigue buenas prácticas en desarrollo de software: clean arch, clean code, solid...
- Puedes usar CSS y Tailwind o lo que consideres mejor para obtener los mejores resultados
- Recuerda mejorar los colores de la UI
- Todo lo implementado debe ser totalmente funcional y libre de bugs para poder ser lanzado a producción
- En la referencia de imágenes que te pasé: la pantalla principal tendremos las opciones para navegar a la pantalla de cronómetro y a la pantalla de cuenta atrás, que están separadas. Si esto cumple buen UX podemos hacerlo igual, si no, haz las mejoras que consideres en cuanto a número de pantallas  y navegación


# Output:
- Me darás los archivos index y script completos y listos para usar. Si necesitas crear un archivo extra como CSS, dámelo también listo para usar

Antes de empezar, evalúa si tienes toda la información necesaria para hacer la implementación. Si no la tienes , hazme las preguntas necesarias y te las contestaré

---
---
# Segundo prompt

tenemos algunos puntos a solucionar:

1- Cuando el cronómetro empieza a contar, los números no se mantienen fijos, sino que se mueven rápidamente de izquierda a derecha, haciendo un flicker del todo indeseable
2- El color del botón cuando se inicia el cronómetro es muy blanco, como la letra, impidiendo que esta se lea
3- En el stopwatch, la introducción de las horas, minutos y segundos no es nada intuitiva, creo que hay que revisar esto a nivel de UX
4 - Los números del cronometro muestran números más allá de los segundos que se salen del espacio reservado: 00:00:04.243.59999999962747