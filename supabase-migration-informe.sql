-- Informe nuevo: añade la tesis de inversión y completa datos vacíos. Ejecutar UNA vez en Supabase > SQL Editor.
-- No pisa números que ya hayas editado: sólo rellena lo que está vacío (nota, tesis) o en 0 (ingresos y objetivo).

alter table assets add column if not exists thesis text;

update assets set
  notes = coalesce(nullif(notes, ''), 'Vivienda Madrid'),
  thesis = coalesce(nullif(thesis, ''), 'Activo prime Madrid centro. Revalorización esperada 3-5% anual. Renta consolidada con inquilino de largo plazo.'),
  inc = case when coalesce(inc, 0) = 0 then 76700 else inc end,
  tgt = case when coalesce(tgt, 0) = 0 then 14.7 else tgt end
where name = 'Recoletos';

update assets set
  notes = coalesce(nullif(notes, ''), 'Fondo RE'),
  thesis = coalesce(nullif(thesis, ''), 'Fondo inmobiliario alternativo. 113k + 5k pendiente retornos. Sin deuda asociada.'),
  inc = case when coalesce(inc, 0) = 0 then 19621 else inc end,
  tgt = case when coalesce(tgt, 0) = 0 then 12.0 else tgt end
where name = 'Atipik';

update assets set
  notes = coalesce(nullif(notes, ''), 'Piso BCN'),
  thesis = coalesce(nullif(thesis, ''), 'Activo Barcelona. Excelente yield sobre coste. Apalancado vía pignoración Andbank.'),
  inc = case when coalesce(inc, 0) = 0 then 39930 else inc end,
  tgt = case when coalesce(tgt, 0) = 0 then 12.1 else tgt end
where name = 'Barbieri 19';

update assets set
  notes = coalesce(nullif(notes, ''), 'Sociedad RE'),
  thesis = coalesce(nullif(thesis, ''), 'Participación en sociedad inmobiliaria. Alto yield relativo.'),
  inc = case when coalesce(inc, 0) = 0 then 10972 else inc end,
  tgt = case when coalesce(tgt, 0) = 0 then 16.5 else tgt end
where name = 'Carmon';

update assets set
  notes = coalesce(nullif(notes, ''), 'Solar'),
  thesis = coalesce(nullif(thesis, ''), 'Solar en proceso. Sin ingresos actuales.')
where name = 'Alzira';

update assets set
  notes = coalesce(nullif(notes, ''), 'Cartera gestionada'),
  thesis = coalesce(nullif(thesis, ''), 'Cartera diversificada global. Target 15% anual.'),
  inc = case when coalesce(inc, 0) = 0 then 36750 else inc end,
  tgt = case when coalesce(tgt, 0) = 0 then 15.0 else tgt end
where name = 'Andbank cartera';

update assets set
  notes = coalesce(nullif(notes, ''), 'Portfolio USD'),
  thesis = coalesce(nullif(thesis, ''), 'Portfolio acciones USA. Concentrado en tecnología y quality growth.'),
  inc = case when coalesce(inc, 0) = 0 then 27596 else inc end,
  tgt = case when coalesce(tgt, 0) = 0 then 15.0 else tgt end
where name = 'USA Pershing';

update assets set
  notes = coalesce(nullif(notes, ''), 'Portfolio USD'),
  thesis = coalesce(nullif(thesis, ''), 'Portfolio complementario USA.'),
  inc = case when coalesce(inc, 0) = 0 then 6064 else inc end,
  tgt = case when coalesce(tgt, 0) = 0 then 15.0 else tgt end
where name = 'USA 2';

update assets set
  notes = coalesce(nullif(notes, ''), 'Liquidado oct''26'),
  thesis = coalesce(nullif(thesis, ''), 'Posición liquidada en octubre 2026.'),
  tgt = case when coalesce(tgt, 0) = 0 then 10.0 else tgt end
where name = 'Degiro';

update assets set
  notes = coalesce(nullif(notes, ''), 'Arte'),
  thesis = coalesce(nullif(thesis, ''), 'Inversión en arte. Alta iliquidez, upside asimétrico.'),
  inc = case when coalesce(inc, 0) = 0 then 4040 else inc end,
  tgt = case when coalesce(tgt, 0) = 0 then 17.0 else tgt end
where name = 'Arte CaroBouzo';

update assets set
  notes = coalesce(nullif(notes, ''), 'PE'),
  thesis = coalesce(nullif(thesis, ''), 'Co-inversión PE. Lock-up 3-5 años.'),
  inc = case when coalesce(inc, 0) = 0 then 2138 else inc end,
  tgt = case when coalesce(tgt, 0) = 0 then 15.0 else tgt end
where name = 'Private Equity';

update assets set
  notes = coalesce(nullif(notes, ''), 'Liquidez'),
  thesis = coalesce(nullif(thesis, ''), 'Reserva de liquidez. Incluye 40k desde Atipik.')
where name = 'Andbank efectivo';

update assets set
  notes = coalesce(nullif(notes, ''), 'Cuenta operativa'),
  thesis = coalesce(nullif(thesis, ''), 'Cuenta operativa Blueberry Capital.')
where name = 'Blueberry Capital';

update assets set
  notes = coalesce(nullif(notes, ''), 'Cuenta personal'),
  thesis = coalesce(nullif(thesis, ''), 'Cuenta bancaria personal.')
where name = 'Santander Caro';

update assets set
  notes = coalesce(nullif(notes, ''), 'Otros bancos'),
  thesis = coalesce(nullif(thesis, ''), 'Saldos bancos varios.')
where name = 'Bancos individuos';
