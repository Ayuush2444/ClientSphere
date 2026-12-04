const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "ClientSphere CRM API",
    version: "1.0.0",
    description: "Enterprise CRM, Sales Pipeline and Workflow Automation API",
  },
  servers: [
    { url: "http://localhost:5000/api/v1" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    "/health": {
      get: {
        summary: "API health check",
        security: [],
        responses: {
          "200": { description: "API is healthy" },
        },
      },
    },
    "/leads": {
      get: {
        summary: "List leads",
        responses: {
          "200": { description: "Leads retrieved" },
          "401": { description: "Authentication required" },
        },
      },
      post: {
        summary: "Create a lead",
        responses: {
          "201": { description: "Lead created" },
          "400": { description: "Invalid input" },
        },
      },
    },
    "/contacts": {
      get: {
        summary: "List contacts",
        responses: { "200": { description: "Contacts retrieved" } },
      },
      post: {
        summary: "Create a contact",
        responses: { "201": { description: "Contact created" } },
      },
    },
    "/companies": {
      get: {
        summary: "List companies",
        responses: { "200": { description: "Companies retrieved" } },
      },
      post: {
        summary: "Create a company",
        responses: { "201": { description: "Company created" } },
      },
    },
    "/opportunities": {
      get: {
        summary: "List opportunities",
        responses: { "200": { description: "Opportunities retrieved" } },
      },
      post: {
        summary: "Create an opportunity",
        responses: { "201": { description: "Opportunity created" } },
      },
    },
    "/imports/leads": {
      post: {
        summary: "Import leads from CSV",
        responses: {
          "200": { description: "Import completed" },
          "400": { description: "Invalid CSV" },
        },
      },
    },
    "/automation/score-lead/{id}": {
      post: {
        summary: "Queue lead scoring",
        parameters: [{
          name: "id",
          in: "path",
          required: true,
          schema: { type: "string" },
        }],
        responses: {
          "202": { description: "Scoring job queued" },
        },
      },
    },
  },
};

export default openApiSpec;