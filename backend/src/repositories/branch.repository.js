import branchModel from "../models/branch.model.js";


// Create a new branch in the database
export async function createBranch(branchData, session = null) {

    const branch = new branchModel(branchData);

    await branch.save({ session });

    return branch.toObject();
}


// Find a branch using its unique branch code
export async function findBranchByCode(branchCode, session = null) {

    return await branchModel.findOne({
        branchCode
    })
        .session(session)
        .lean();
}


// Find a branch using its MongoDB ID
export async function findBranchById(branchId, session = null) {

    return await branchModel.findById(branchId)
        .session(session)
        .lean();
}