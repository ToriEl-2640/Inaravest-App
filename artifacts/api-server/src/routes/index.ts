import { Router, type IRouter } from "express";
import healthRouter from "./health";
import registriesRouter from "./registries";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(registriesRouter);
router.use(statsRouter);

export default router;
