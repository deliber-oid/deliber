-- Consulta de demostración para recorrer el flujo ciudadano.
-- Textos ficticios. No corresponde a un expediente real.

insert into topics (id, title, description, status)
values (
  '11111111-1111-4111-8111-111111111111',
  'Ordenanza de terrazas en el casco histórico',
  'Consulta pública previa sobre una futura ordenanza de terrazas. El texto todavía no está redactado: se pide opinión sobre horarios, ocupación de la acera y ruido. La participación es anónima y no forma, por sí sola, el expediente administrativo.',
  'active'
);

insert into statements (id, topic_id, content, status, order_index)
values
  (
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111111',
    'Las terrazas deberían cerrar como máximo a las 23:30 entre semana.',
    'approved',
    0
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111111',
    'La ocupación de la acera no debería superar la mitad del ancho peatonal.',
    'approved',
    1
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111111',
    'El mobiliario de terraza debería recogerse al cerrar el local.',
    'approved',
    2
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    '11111111-1111-4111-8111-111111111111',
    'La música en el exterior debería prohibirse a partir de las 22:00.',
    'approved',
    3
  ),
  (
    '22222222-2222-4222-8222-222222222205',
    '11111111-1111-4111-8111-111111111111',
    'Las terrazas grandes deberían presentar un plan de control de ruido.',
    'approved',
    4
  ),
  (
    '22222222-2222-4222-8222-222222222206',
    '11111111-1111-4111-8111-111111111111',
    'Habría que frenar nuevas licencias si la calle ya está saturada.',
    'approved',
    5
  );
