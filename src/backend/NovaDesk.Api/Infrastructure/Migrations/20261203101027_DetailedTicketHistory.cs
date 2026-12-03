using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace NovaDesk.Api.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class DetailedTicketHistory : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Field",
                table: "History",
                type: "character varying(32)",
                maxLength: 32,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "NewValue",
                table: "History",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "OldValue",
                table: "History",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Field",
                table: "History");

            migrationBuilder.DropColumn(
                name: "NewValue",
                table: "History");

            migrationBuilder.DropColumn(
                name: "OldValue",
                table: "History");
        }
    }
}
