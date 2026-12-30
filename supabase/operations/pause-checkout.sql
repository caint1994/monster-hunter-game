-- Emergency stop. Run as the migration owner in autocommit mode.
-- Commit the pause before expiring any existing sessions at Stripe.
select scanborn_payments.pause_checkout();
select accept_orders from scanborn_payments.settings where singleton;
