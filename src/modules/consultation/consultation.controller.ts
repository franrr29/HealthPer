import { NextFunction, Request, Response } from "express";
import { createConsultation as createConsultationService, getConsultationByIdService, 
  patchFields, requestSummary, editConsultationSummary, signConsultationService, transcribeConsultationAudio,
  listConsultations, listPatientConsultations, previewSignature } from "./consultation.service";
import { getJobStatus } from "../jobs/job.service";
import { schemaConsult, schemaConsultParams, schemaConsultPatch, schemaJobParams } from "../../schemas/schema.consultation";
import { signApprovalSchema } from "../../schemas/schema.patientMemory";
import { consultationListQuerySchema } from "../../schemas/schema.pagination";



// Crea una consulta medica usando el doctor autenticado y valida los datos recibidos

export async function createConsultation(req: Request,res: Response,next: NextFunction
) {

  try {

    if (!req.user) {

      res.status(401).json({ success: false, message: "Unauthorized" });
      return;

    }


    const { id: doctor_id } = req.user;

    const consultInfo = schemaConsult.parse(req.body);

    const crearConsult = await createConsultationService(consultInfo.patient_id,doctor_id,consultInfo.transcript
    );

    if (crearConsult === null) {

      return res.status(404).json({

        success: false, message: "Failed to create consult"

      });
    }

    return res.status(201).json({

      message: "Consult created",

      data: crearConsult

    });

  } catch (error) {

    next(error);
  }
}

//GET para traer las consultas relacionadas al paciente por parte del doctor:

export async function getConsultation(req: Request, res: Response, next: NextFunction) {
  
  try {


    if (!req.user) {

      res.status(401).json({ success: false, message: "Unauthorized" });
      return;

    }


    const consultIDs = schemaConsultParams.parse(req.params);

    const { id: doctor_id } = req.user;

    const consultation = await getConsultationByIdService(consultIDs.id,doctor_id);

    if (!consultation) {

      return res.status(404).json({

        success: false, message: "No consultations found"

      });
    }

    return res.status(200).json({

      message: "Consultations fetched successfully",

      consultation
    });

  } catch (error) {

    next(error);

  }
}


export async function getConsultations(req: Request, res: Response, next: NextFunction) {

  try {

    if (!req.user) {

      res.status(401).json({ success: false, message: "Unauthorized" });
      return;

    }

    const page = await listConsultations(req.user.id, consultationListQuerySchema.parse(req.query));

    res.status(200).json({ success: true, data: page });

  } catch (error) {

    next(error);
  }
}


export async function getPatientConsultations(req: Request, res: Response, next: NextFunction) {

  try {

    if (!req.user) {

      res.status(401).json({ success: false, message: "Unauthorized" });
      return;

    }

    const { id: patient_id } = schemaConsultParams.parse(req.params);
    const query = consultationListQuerySchema.parse(req.query);
    const page = await listPatientConsultations(patient_id, req.user.id, query);

    res.status(200).json({ success: true, data: page });

  } catch (error) {

    next(error);
  }
}


//PATCH para modificar X campos por parte del medico:

export async function patchConsultation(req: Request, res: Response, next: NextFunction) {
  
  try {


    if (!req.user) {

      res.status(401).json({ success: false, message: "Unauthorized" });
      return;

    }


    const { id: consultation_id } = schemaConsultParams.parse(req.params);
    const { id: doctor_id } = req.user;
    const fields = schemaConsultPatch.parse(req.body);

    if (Object.keys(fields).length === 0){

       return res.status(400).json({ success: false, message: "At least one field is required for update" });
    }
    
    const patchedFields= await patchFields (consultation_id, doctor_id, fields);

    if (!patchedFields){

       return res.status(404).json({ success: false, message: "Unable to patch patient data"})
    }

    res.status(200).json({

      message: "Patient information updated succesfully",
    
    });


  } catch (error){

    next (error)

  }
}


//Enviar el buffer con el audio a whisper.service y traer la transcripcion del audio

export async function transcribeConsultation(req: Request, res: Response, next: NextFunction) {
  
  try {


    if (!req.user) {

      res.status(401).json({ success: false, message: "Unauthorized" });
      return;

    }


    const { id: doctor_id } = req.user;
    const { id: consultation_id } = schemaConsultParams.parse(req.params);

    const audioBuffer = req.file?.buffer;


    if (!audioBuffer) {

      return res.status(400).json({

        success: false, message: "Audio file is required"

      });
    }


    const sendAudio = await transcribeConsultationAudio(consultation_id, doctor_id, audioBuffer, req.file?.mimetype);


    if (!sendAudio) {

      return res.status(500).json({

        success: false, message: "Audio transcription failed"

      });
    }

    return res.status(200).json({

      message: "Audio transcribed successfully",

      transcription: sendAudio

    });

  } catch (error) {

    next(error);

  }
}


//Funcion para generar resumen de consulta que envia a summarizeConsultation en consultation.service:
export async function summarizeConsultationController (req: Request, res: Response, next: NextFunction) {

  try {


    if (!req.user) {

      res.status(401).json({ success: false, message: "Unauthorized" });
      return;

    }


    const { id: doctor_id } = req.user;
    const { id: consultation_id } = schemaConsultParams.parse(req.params);

    const result = await requestSummary(consultation_id, doctor_id);

    if ("jobId" in result) {
      return res.status(202).json({ success: true, message: "Summary queued", data: result });
    }

    return res.status(200).json({

      message: "Consultation summarized successfully",
      data: result.summary

  })


  } catch (error) {

    next(error);    
} 
}


export async function getSummaryJobController(req: Request, res: Response, next: NextFunction) {

  try {

    if (!req.user) {

      res.status(401).json({ success: false, message: "Unauthorized" });
      return;

    }

    const { id: consultation_id } = schemaConsultParams.parse(req.params);
    const { jobId } = schemaJobParams.parse(req.params);
    const job = await getJobStatus(jobId, consultation_id, req.user.id);

    // the summary is read from the database, redis only knows whether it is done
    const summary = job.status === "completed"
      ? (await getConsultationByIdService(consultation_id, req.user.id))?.ai_summary
      : undefined;

    res.status(200).json({ success: true, data: { ...job, summary } });

  } catch (error) {

    next(error);
  }
}


//Funcion para generar resumen de consulta envia a consultation.service y guardar el resumen en la base de datos:

export async function editSummaryController (req: Request, res: Response, next: NextFunction) {

  try {


    if (!req.user) {

      res.status(401).json({ success: false, message: "Unauthorized" });
      return;

    }


    const { id: doctor_id } = req.user;
    const { id: consultation_id } = schemaConsultParams.parse(req.params);
    const { edited_summary } = schemaConsultPatch.parse(req.body);

    if (!edited_summary) {
      return res.status(400).json({ success: false, message: "edited_summary is required" });
    }

    const result = await editConsultationSummary(consultation_id, doctor_id, edited_summary);

    if (!result) {
      return res.status(404).json({ success: false, message: "Consultation not found" });
    }

    return res.status(200).json({ 
      
      message: "Summary edited successfully", 
      
      data: result });

  } catch (error) {
    
    next(error);
  }
}


export async function previewSignatureController(req: Request, res: Response, next: NextFunction) {

  try {

    if (!req.user) {

      res.status(401).json({ success: false, message: "Unauthorized" });
      return;

    }

    const { id: consultation_id } = schemaConsultParams.parse(req.params);
    const preview = await previewSignature(consultation_id, req.user.id);

    res.status(200).json({ success: true, data: preview });

  } catch (error) {

    next(error);
  }
}


//Funcion que permite al doctor firmar la consulta luego de verificar en service y darle status signed:
export async function signConsultationController(req: Request, res: Response, next: NextFunction) {

  try {

     if (!req.user) {

      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    
    }

    
    const { id: doctor_id } = req.user;
    const { id: consultation_id } = schemaConsultParams.parse(req.params);


    //Sin if porque service ya maneja el error si no hay resumen de la consulta o no existe

    // without a body the memory is computed at signing time
    const hasApproval = Object.keys(req.body ?? {}).length > 0;

    await signConsultationService(consultation_id, doctor_id, hasApproval ? signApprovalSchema.parse(req.body) : undefined);

    return res.status(200).json({
      message: "Consultation signed successfully"
    });

  } catch (error) {
    next(error);
  }

}

