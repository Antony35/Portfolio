import Migration from "./Migration.astro";
import OneTool from "./OneTool.astro";
import Ticket from "./Ticket.astro";

/** The drawing of each service, by the name of its content file. */
export const visuals: Record<string, typeof Ticket> = {
	"renfort-symfony-agence": Ticket,
	"outil-metier-sur-mesure": OneTool,
	"maintenance-migration-symfony": Migration,
};
