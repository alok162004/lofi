import { Response } from "express";
import { AuthRequest } from "@/middleware/auth.middleware";
import * as PartyService from "@/services/party.service";
import { sendSuccess, sendCreated, sendNotFound, sendError } from "@/utils/response";

export const getParties = async (req: AuthRequest, res: Response) => {
  try {
    const type = req.query.type as string | undefined;
    const parties = await PartyService.getAll(req.businessId!, type);
    return sendSuccess(res, parties);
  } catch (err) {
    return sendError(res, "Failed to fetch parties", 500, err);
  }
};

export const getPartyById = async (req: AuthRequest, res: Response) => {
  try {
    const party = await PartyService.getById(req.params.id as string, req.businessId!);
    if (!party) return sendNotFound(res, "Party not found");
    return sendSuccess(res, party);
  } catch (err) {
    return sendError(res, "Failed to fetch party", 500, err);
  }
};

export const createParty = async (req: AuthRequest, res: Response) => {
  try {
    const party = await PartyService.create(req.businessId!, req.body);
    return sendCreated(res, party, "Party created");
  } catch (err) {
    return sendError(res, "Failed to create party", 500, err);
  }
};

export const updateParty = async (req: AuthRequest, res: Response) => {
  try {
    const party = await PartyService.update(req.params.id as string, req.businessId!, req.body);
    if (!party) return sendNotFound(res, "Party not found");
    return sendSuccess(res, party, "Party updated");
  } catch (err) {
    return sendError(res, "Failed to update party", 500, err);
  }
};

export const deleteParty = async (req: AuthRequest, res: Response) => {
  try {
    await PartyService.remove(req.params.id as string, req.businessId!);
    return sendSuccess(res, null, "Party deleted");
  } catch (err) {
    return sendError(res, "Failed to delete party", 500, err);
  }
};
