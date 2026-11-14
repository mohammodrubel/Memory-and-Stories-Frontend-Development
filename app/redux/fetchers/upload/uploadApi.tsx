import { baseApi } from "../../api/baseApi";

export interface UploadedFile {
  url: string;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
}

export const uploadApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    uploadImage: builder.mutation<{ data: UploadedFile }, FormData>({
      query: (formData) => ({
        url: `/upload/image`,
        method: "POST",
        body: formData,
      }),
    }),
    uploadImages: builder.mutation<{ data: UploadedFile[] }, FormData>({
      query: (formData) => ({
        url: `/upload/images`,
        method: "POST",
        body: formData,
      }),
    }),
    deleteUploadedFile: builder.mutation<unknown, string>({
      query: (filename) => ({
        url: `/upload/${filename}`,
        method: "DELETE",
      }),
    }),
  }),
});

export const {
  useUploadImageMutation,
  useUploadImagesMutation,
  useDeleteUploadedFileMutation,
} = uploadApi;
