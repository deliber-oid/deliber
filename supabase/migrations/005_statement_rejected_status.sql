-- Nuevo estado de moderación. El valor no se usa en este archivo:
-- PostgreSQL no permite emplear un valor de enum en la misma transacción en que se añade.

alter type statement_status add value if not exists 'rejected';
