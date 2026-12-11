# Code Review — MindClay Mental Health Prediction

## Fixed in this package

1. **Stress_Level request type mismatch**
   - The original FastAPI schema declared `Stress_Level: int`.
   - The training notebook's saved preprocessing pipeline uses an `OrdinalEncoder` over the original string categories `Low`, `Medium`, `High`, `Very High`.
   - The corrected backend accepts `Stress_Level: str` and passes it unchanged to the saved pipeline.

2. **CORS**
   - The original backend did not configure CORS, so browser requests from the Vite frontend would be blocked.
   - The corrected backend enables local development origins and supports a `FRONTEND_ORIGINS` environment variable for deployment.

3. **Country grouping**
   - The frontend metadata is now generated from the supplied CSV.
   - The backend's `group_country` mapping uses the same top-10 categories used in the notebook's feature-engineering step.

4. **Physical activity validation**
   - The raw CSV contains negative values in `Physical_Activity_Hours`.
   - The training notebook explicitly clips this feature at zero before training.
   - The sync script now reflects the cleaned lower bound of `0.0` instead of exposing the raw negative minimum.

5. **Prediction response parsing**
   - Removed the fallback that treated any lone numeric field in a response object as the prediction.
   - The frontend now relies on the configured prediction key or recognized prediction keys, avoiding false scores from fields such as status codes.

6. **Project metadata**
   - `src/config/projectMeta.json` is populated from the actual backend and CSV: `POST /predict`, identity field mapping, response key, country categories, numeric ranges, and score range.

## Verified

- Python syntax compilation passed for `backend/main.py` and `scripts/sync_from_project.py`.
- The sync script completed successfully against the supplied CSV and corrected backend.
- Static consistency checks passed for route, request field mapping, response key, Stress_Level string handling, country categories, and cleaned physical-activity range.
- ZIP archive integrity checked after packaging.

## Not verified / required to complete end-to-end testing

- `Mental_Health_Model.pkl` was not present in the Library files inspected or in the website ZIP. It must be copied into `backend/` (or `MODEL_PATH` set) before the API can start.
- Frontend dependency installation could not complete in this environment; `vite` was unavailable and npm installation timed out / had no offline cache. Therefore `npm run build` was not verified here.
- A real prediction request cannot be tested until the exact saved `.pkl` model artifact is supplied.
