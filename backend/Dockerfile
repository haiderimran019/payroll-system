# Docker image for the C++ web API (used by Render)
FROM gcc:13
WORKDIR /app
# Copy the backend folder (code, libraries and seed CSV data)
COPY . .
# Compile the server with the same command students use
RUN sh build_server.sh
# Let the server write to the CSV files even when the host runs it as a normal user
RUN chmod -R a+rwX /app/data
EXPOSE 8080
# Render sets PORT; the server reads it (default 8080)
CMD ["./server"]
